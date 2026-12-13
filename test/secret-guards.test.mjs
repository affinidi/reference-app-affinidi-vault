import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { PUBLISHED_EXAMPLE_SECRET, repoRoot } from './helpers.mjs'

// Each sample must refuse to start when its session secret is empty or the published example value.
const RANDOM_SECRET = randomBytes(32).toString('base64url')

const NODE_GUARDS = [
  'generator/nextjs/template/src/lib/env.ts',
  'generator/nextjs/overrides/auth0-nextjs-nextauthjs/src/lib/env.ts',
  'samples/affinidi-nextjs-nextauthjs/src/lib/env.ts',
  'samples/auth0-nextjs-nextauthjs/src/lib/env.ts',
  'generator/eventi/template/src/lib/secrets.ts',
  'samples/affinidi-usecase-eventi/src/lib/secrets.ts',
]

const PYTHON_GUARDS = {
  FLASK_SECRET: [
    'generator/flask/template/config.py',
    'samples/affinidi-flask-authlib/config.py',
    'samples/auth0-flask-authlib/config.py',
  ],
  FASTAPI_SECRET: [
    'generator/fastapi/template/app.py',
    'generator/fastapi/overrides/auth0-fastapi-authlib/app.py',
    'samples/affinidi-fastapi-authlib/app.py',
    'samples/auth0-fastapi-authlib/app.py',
  ],
  STARLETTE_SECRET: [
    'generator/starlette/template/app.py',
    'generator/starlette/overrides/auth0-starlette-authlib/app.py',
    'samples/affinidi-starlette-authlib/app.py',
    'samples/auth0-starlette-authlib/app.py',
  ],
  DJANGO_SECRET: [
    'generator/django/template/django_reference_app/settings.py',
    'samples/affinidi-django-authlib/django_reference_app/settings.py',
    'samples/auth0-django-authlib/django_reference_app/settings.py',
  ],
}

const loginEnv = {
  NEXTAUTH_URL: 'http://localhost:3000',
  NEXT_PUBLIC_SOCIAL_CONNECTOR_NAME: 'connector',
  PROVIDER_CLIENT_ID: 'client-id',
  PROVIDER_CLIENT_SECRET: 'client-secret',
  PROVIDER_ISSUER: 'https://issuer.example',
  PATH: process.env.PATH,
}

const loadNodeModule = (file, secret) =>
  spawnSync(
    process.execPath,
    ['--input-type=module', '-e', `await import(${JSON.stringify(pathToFileURL(join(repoRoot, file)).href)})`],
    { env: { ...loginEnv, NEXTAUTH_SECRET: secret }, encoding: 'utf-8' },
  )

const runPython = (file, key, secret) =>
  spawnSync('python3', ['-I', join(repoRoot, 'test/run_with_stubs.py'), join(repoRoot, file)], {
    env: { ...loginEnv, [key]: secret },
    encoding: 'utf-8',
  })

for (const file of NODE_GUARDS) {
  test(`${file} refuses the published example secret`, () => {
    const result = loadNodeModule(file, PUBLISHED_EXAMPLE_SECRET)
    assert.notEqual(result.status, 0, 'module loaded with the published example secret')
    assert.match(result.stderr, /NEXTAUTH_SECRET/)
  })

  test(`${file} loads with a random secret`, () => {
    const result = loadNodeModule(file, RANDOM_SECRET)
    assert.equal(result.status, 0, result.stderr)
  })
}

for (const [key, files] of Object.entries(PYTHON_GUARDS)) {
  for (const file of files) {
    for (const [label, secret] of [
      ['an empty', ''],
      ['the published example', PUBLISHED_EXAMPLE_SECRET],
    ]) {
      test(`${file} refuses ${label} ${key}`, () => {
        const result = runPython(file, key, secret)
        assert.notEqual(result.status, 0, `started with ${label} secret`)
        assert.match(result.stderr, new RegExp(`RuntimeError: .*${key}`))
      })
    }

    test(`${file} starts with a random ${key}`, () => {
      const result = runPython(file, key, RANDOM_SECRET)
      assert.equal(result.status, 0, result.stderr)
    })
  }
}
