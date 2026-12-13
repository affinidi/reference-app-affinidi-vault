import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { findEnvExamples, PUBLISHED_EXAMPLE_SECRET, repoRoot, SECRET_KEYS, unquote } from './helpers.mjs'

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
    'STARLETTE_SECRET="a-value-the-developer-chose"',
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
    assert.equal(first.STARLETTE_SECRET, 'a-value-the-developer-chose', 'a value the developer set is kept')
    assert.equal(first.PROVIDER_CLIENT_ID, '', 'settings that are not secrets are left alone')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
