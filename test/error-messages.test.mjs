import { test } from 'node:test'
import assert from 'node:assert/strict'
import { register } from 'node:module'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { repoRoot } from './helpers.mjs'

// API routes must not pass upstream error text (internal ids, request details) to the browser.
register('./stubs/hooks.mjs', import.meta.url)

const APPS = ['generator/nextjs/template', 'samples/affinidi-nextjs-nextauthjs', 'samples/auth0-nextjs-nextauthjs']
const UPSTREAM_DETAIL = 'internal-detail-7f3a'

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
        httpStatusCode: 400,
        details: [{ issue: UPSTREAM_DETAIL }],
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
      console.log = () => {}
      try {
        await handler({ method: 'POST', query: request.query ?? {}, body: request.body }, res)
      } finally {
        console.log = log
      }
      assert.ok(res.statusCode >= 400, `status ${res.statusCode}`)
      assert.doesNotMatch(JSON.stringify(res.body), new RegExp(UPSTREAM_DETAIL))
    })
  }
}
