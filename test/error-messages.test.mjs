import { test } from 'node:test'
import assert from 'node:assert/strict'
import { register } from 'node:module'
import { join } from 'node:path'
import { readdirSync, readFileSync } from 'node:fs'
import { inspect } from 'node:util'
import { pathToFileURL } from 'node:url'
import { repoRoot } from './helpers.mjs'

// API routes must not pass upstream error text (internal ids, request details) to the browser.
register('./stubs/hooks.mjs', import.meta.url)

const APPS = ['generator/nextjs/template', 'samples/affinidi-nextjs-nextauthjs', 'samples/auth0-nextjs-nextauthjs']
const UPSTREAM_DETAIL = 'internal-detail-7f3a'
// Stands in for the project token an API client keeps in the failed request it attaches to its error.
const PROJECT_TOKEN = 'dummy-project-token-5c1e'

const ROUTES = {
  'issuance/list-issuance-data-records.ts': { query: { issuanceConfigurationId: 'config-1' } },
  'issuance/change-credential-status.ts': {
    query: { issuanceConfigurationId: 'config-1' },
    body: JSON.stringify({ issuanceRecordId: 'record-1', changeReason: 'INVALID_CREDENTIAL' }),
  },
  'iota/init-share.ts': {
    body: { configurationId: 'config-1', queryId: 'query-1', redirectUri: 'https://app.example/cb', nonce: 'n1' },
  },
  'iota/iota-response.ts': {
    body: { configurationId: 'config-1', correlationId: 'c1', transactionId: 't1', responseCode: 'r1' },
  },
}

for (const app of APPS) {
  for (const [route, request] of Object.entries(ROUTES)) {
    test(`${app}: ${route} does not return upstream error details`, async () => {
      const { default: handler } = await import(pathToFileURL(join(repoRoot, app, 'src/pages/api', route)).href)
      globalThis.testSession = { userId: 'did:key:alice' }
      globalThis.upstreamError = Object.assign(new Error(`upstream failed: ${UPSTREAM_DETAIL}`), {
        httpStatusCode: 401,
        details: [{ issue: UPSTREAM_DETAIL }],
        config: { headers: { Authorization: `Bearer ${PROJECT_TOKEN}` } },
      })
      const res = {
        statusCode: 0,
        body: undefined,
        status(code) {
          this.statusCode = code
          return this
        },
        json(payload) {
          this.body = payload
          return this
        },
      }
      const log = console.log
      const logged = []
      console.log = (...args) => logged.push(args.map((arg) => (typeof arg === 'string' ? arg : inspect(arg, { depth: 10 }))).join(' '))
      try {
        await handler({ method: 'POST', query: request.query ?? {}, body: request.body }, res)
      } finally {
        console.log = log
      }
      assert.ok(res.statusCode >= 400, `status ${res.statusCode}`)
      assert.doesNotMatch(JSON.stringify(res.body), new RegExp(UPSTREAM_DETAIL))
      // The server log says what failed, but never holds the request's token.
      assert.ok(logged.length > 0, 'the failure is logged')
      assert.doesNotMatch(logged.join('\n'), new RegExp(PROJECT_TOKEN))
      assert.match(logged.join('\n'), /upstream failed/)
      // The upstream's own status is not passed to the browser.
      assert.notEqual(res.statusCode, 401)
    })
  }
}

const IOTA_ROUTES = ['iota/init-share.ts', 'iota/iota-response.ts']

for (const app of APPS) {
  for (const route of IOTA_ROUTES) {
    test(`${app}: ${route} answers bad input with 400 and upstream failures with 502`, async () => {
      const { default: handler } = await import(pathToFileURL(join(repoRoot, app, 'src/pages/api', route)).href)
      const call = async (body) => {
        const res = {
          statusCode: 0,
          status(code) {
            this.statusCode = code
            return this
          },
          json() {
            return this
          },
        }
        const log = console.log
        console.log = () => {}
        try {
          await handler({ method: 'POST', query: {}, body }, res)
        } finally {
          console.log = log
        }
        return res.statusCode
      }
      globalThis.upstreamError = Object.assign(new Error('forbidden'), { httpStatusCode: 403 })
      for (const body of [undefined, {}, { configurationId: 7 }]) {
        assert.equal(await call(body), 400, JSON.stringify(body))
      }
      assert.equal(await call(ROUTES[route].body), 502)
    })
  }
}

// Every Next.js app, eventi included: a route that logs a failure logs what failed, not the error
// object, which can carry the request and its token.
test('no API route logs a whole error object', () => {
  const apps = [...APPS, 'generator/eventi/template', 'samples/affinidi-usecase-eventi']
  const files = apps.flatMap((app) =>
    readdirSync(join(repoRoot, app, 'src/pages/api'), { recursive: true })
      .filter((file) => String(file).endsWith('.ts'))
      .map((file) => join(app, 'src/pages/api', String(file))),
  )
  assert.ok(files.length > 30, `${files.length} routes`)
  for (const file of files) {
    assert.doesNotMatch(readFileSync(join(repoRoot, file), 'utf-8'), /console\.(log|error)\(\s*(error|err|e)\s*\)/, file)
  }
})
