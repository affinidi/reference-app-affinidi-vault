import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = fileURLToPath(new URL('..', import.meta.url))

// Every copy of the FastAPI sign-in callback: the generator's template and overrides, and the
// samples generated from them.
const FASTAPI_APPS = [
  'generator/fastapi/template/app.py',
  ...readdirSync(join(repoRoot, 'generator/fastapi/overrides')).map((name) => `generator/fastapi/overrides/${name}/app.py`),
  ...readdirSync(join(repoRoot, 'samples'))
    .filter((name) => name.includes('fastapi'))
    .map((name) => `samples/${name}/app.py`),
].filter((file) => existsSync(join(repoRoot, file)))

const callSignInCallback = (file, errorText) =>
  spawnSync('python3', ['-I', join(repoRoot, 'test/fastapi_callback_error.py'), join(repoRoot, file), errorText], {
    encoding: 'utf-8',
  })

test('finds the FastAPI sign-in callbacks', () => {
  assert.ok(FASTAPI_APPS.includes('generator/fastapi/template/app.py'), FASTAPI_APPS.join(', '))
  assert.ok(FASTAPI_APPS.some((file) => file.startsWith('samples/')), FASTAPI_APPS.join(', '))
})

for (const file of FASTAPI_APPS) {
  test(`${file} shows the callback error as text, not markup`, () => {
    const result = callSignInCallback(file, '<script>1</script>')
    assert.equal(result.status, 0, result.stderr)
    assert.doesNotMatch(result.stdout, /<script/i)
    assert.equal(result.stdout, '<h1>&lt;script&gt;1&lt;/script&gt;</h1>')
  })

  test(`${file} still shows a plain error code unchanged`, () => {
    const result = callSignInCallback(file, 'access_denied')
    assert.equal(result.status, 0, result.stderr)
    assert.equal(result.stdout, '<h1>access_denied</h1>')
  })
}
