import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { findEnvExamples, PUBLISHED_EXAMPLE_SECRET, PUBLISHED_EXAMPLE_VALUES, repoRoot, SECRET_KEYS, unquote } from './helpers.mjs'

const parseEnv = (text) =>
  Object.fromEntries(
    text
      .split('\n')
      .map((line) => line.match(/^([A-Z0-9_]+)=(.*)$/))
      .filter(Boolean)
      .map(([, key, value]) => [key, unquote(value)]),
  )

test('no .env.example ships a value for a session secret', () => {
  const shipped = findEnvExamples().flatMap((file) => {
    const env = parseEnv(readFileSync(join(repoRoot, file), 'utf-8'))
    return SECRET_KEYS.filter((key) => env[key]).map((key) => `${file}: ${key}`)
  })
  assert.deepEqual(shipped, [])
})

test('generated .env files get their own random secrets', async () => {
  const { fillEmptySecrets } = await import('../generator/envSecrets.mjs')
  const dir = mkdtempSync(join(tmpdir(), 'env-secrets-'))
  const envPath = join(dir, '.env')
  const input = [
    'NEXTAUTH_SECRET=""',
    'FLASK_SECRET=',
    'APP_KEY=',
    `DJANGO_SECRET="${PUBLISHED_EXAMPLE_SECRET}"`,
    'STARLETTE_SECRET="example-value-the-developer-chose"',
    'PROVIDER_CLIENT_ID=""',
    '',
  ].join('\n')
  const generate = async () => {
    writeFileSync(envPath, input)
    await fillEmptySecrets(envPath)
    return parseEnv(readFileSync(envPath, 'utf-8'))
  }
  try {
    const first = await generate()
    const second = await generate()
    for (const key of ['NEXTAUTH_SECRET', 'FLASK_SECRET', 'DJANGO_SECRET']) {
      assert.ok(Buffer.from(first[key], 'base64url').length >= 32, `${key} has at least 32 random bytes`)
      assert.notEqual(first[key], second[key], `${key} differs between two generated copies`)
    }
    assert.notEqual(first.DJANGO_SECRET, PUBLISHED_EXAMPLE_SECRET, 'the published example value is replaced')
    assert.match(first.APP_KEY, /^base64:/)
    assert.equal(Buffer.from(first.APP_KEY.slice('base64:'.length), 'base64').length, 32)
    assert.equal(first.STARLETTE_SECRET, 'example-value-the-developer-chose', 'a value the developer set is kept')
    assert.equal(first.PROVIDER_CLIENT_ID, '', 'settings that are not secrets are left alone')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('published or empty secrets are replaced however the .env line is written', async () => {
  const { fillEmptySecrets } = await import('../generator/envSecrets.mjs')
  const dir = mkdtempSync(join(tmpdir(), 'env-secrets-'))
  const envPath = join(dir, '.env')
  const [published, publishedAppKey] = PUBLISHED_EXAMPLE_VALUES
  const lines = [
    `export APP_KEY=${publishedAppKey}`,
    `DJANGO_SECRET = "${published}"`,
    `FLASK_SECRET="${published}" # set by the old example`,
    `NEXTAUTH_SECRET=${published} # bare value with a comment`,
    'FASTAPI_SECRET= # left empty',
    `STARLETTE_SECRET='${published}'`,
    'PROVIDER_CLIENT_ID="client # not a comment"',
  ]
  try {
    for (const lineEnd of ['\n', '\r\n']) {
      writeFileSync(envPath, lines.join(lineEnd) + lineEnd)
      await fillEmptySecrets(envPath)
      const written = readFileSync(envPath, 'utf-8')
      assert.equal(written.split(lineEnd).length, lines.length + 1, 'line ends are kept')
      if (lineEnd === '\n') assert.ok(!written.includes('\r'), 'no CR added')
      for (const value of PUBLISHED_EXAMPLE_VALUES) {
        assert.ok(!written.includes(value), `a published value is left in: ${JSON.stringify(written)}`)
      }
      const out = written.split(lineEnd)
      assert.match(out[0], /^export APP_KEY=base64:\S{44}$/)
      assert.match(out[1], /^DJANGO_SECRET = "[\w-]{43}"$/)
      assert.match(out[2], /^FLASK_SECRET="[\w-]{43}" # set by the old example$/)
      assert.match(out[3], /^NEXTAUTH_SECRET="[\w-]{43}" # bare value with a comment$/)
      assert.match(out[4], /^FASTAPI_SECRET= "[\w-]{43}" # left empty$/)
      assert.match(out[5], /^STARLETTE_SECRET="[\w-]{43}"$/)
      assert.equal(out[6], 'PROVIDER_CLIENT_ID="client # not a comment"')
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
