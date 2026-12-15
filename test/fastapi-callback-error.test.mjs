import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { PYTHON, repoRoot } from './helpers.mjs'

// Every copy of the FastAPI sign-in callback: the generator's template and overrides, and the
// samples generated from them.
const FASTAPI_APPS = [
  'generator/fastapi/template/app.py',
  ...readdirSync(join(repoRoot, 'generator/fastapi/overrides')).map((name) => `generator/fastapi/overrides/${name}/app.py`),
  ...readdirSync(join(repoRoot, 'samples'))
    .filter((name) => name.includes('fastapi'))
    .map((name) => `samples/${name}/app.py`),
].filter((file) => existsSync(join(repoRoot, file)))

// The status and page the callback returns for a sign-in that ended with `errorText`.
const callSignInCallback = (file, errorText) => {
  const result = spawnSync(PYTHON, ['-I', join(repoRoot, 'test/fastapi_callback_error.py'), join(repoRoot, file), errorText], {
    encoding: 'utf-8',
  })
  // A missing interpreter says so, instead of failing on the exit status alone.
  assert.ifError(result.error)
  assert.equal(result.status, 0, result.stderr)
  return JSON.parse(result.stdout)
}

test('finds the FastAPI sign-in callbacks', () => {
  assert.ok(FASTAPI_APPS.includes('generator/fastapi/template/app.py'), FASTAPI_APPS.join(', '))
  assert.ok(FASTAPI_APPS.some((file) => file.startsWith('samples/')), FASTAPI_APPS.join(', '))
})

for (const file of FASTAPI_APPS) {
  test(`${file} shows the callback error as text, not markup`, () => {
    const page = callSignInCallback(file, '<script>1</script>')
    assert.doesNotMatch(page.body, /<script/i)
    assert.equal(page.body, '<h1>&lt;script&gt;1&lt;/script&gt;</h1>')
  })

  test(`${file} still shows a plain error code unchanged`, () => {
    assert.equal(callSignInCallback(file, 'access_denied').body, '<h1>access_denied</h1>')
  })

  test(`${file} answers a failed sign-in with 400, not 200`, () => {
    assert.equal(callSignInCallback(file, 'access_denied').status, 400)
  })
}
