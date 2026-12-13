import { test } from 'node:test'
import assert from 'node:assert/strict'
import { register } from 'node:module'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { repoRoot } from './helpers.mjs'

// Runs the real /api/issuance/start handler of each Next.js copy. Only the session lookup and the
// calls to the issuance API are stubbed (see stubs/hooks.mjs). Needs the apps' node_modules
// (`npm install` at the repository root installs them).
register('./stubs/hooks.mjs', import.meta.url)

const APPS = ['generator/nextjs/template', 'samples/affinidi-nextjs-nextauthjs', 'samples/auth0-nextjs-nextauthjs']
const ALICE = 'did:key:alice'
const credential = { credentialTypeId: 'TestCredential', credentialData: { name: 'Alice' } }

async function callStart(app, { session = null, body }) {
  const { default: handler } = await import(pathToFileURL(join(repoRoot, app, 'src/pages/api/issuance/start.ts')).href)
  globalThis.testSession = session
  globalThis.issuanceCalls = []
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
  await handler({ method: 'POST', body }, res)
  return { status: res.statusCode, calls: globalThis.issuanceCalls }
}

for (const app of APPS) {
  test(`${app}: an anonymous caller cannot start an issuance`, async () => {
    const result = await callStart(app, {
      body: { claimMode: 'FIXED_HOLDER', holderDid: 'did:key:anyone', credentials: [credential] },
    })
    assert.equal(result.status, 401)
    assert.equal(result.calls.length, 0)
  })

  test(`${app}: a user cannot issue to another holder`, async () => {
    const result = await callStart(app, {
      session: { userId: ALICE },
      body: { claimMode: 'FIXED_HOLDER', holderDid: 'did:key:mallory', credentials: [credential] },
    })
    assert.equal(result.status, 403)
    assert.equal(result.calls.length, 0)
  })

  test(`${app}: a fixed-holder offer goes to the signed-in user`, async () => {
    const result = await callStart(app, {
      session: { userId: ALICE },
      body: { claimMode: 'FIXED_HOLDER', credentials: [credential] },
    })
    assert.equal(result.status, 200)
    assert.equal(result.calls.length, 1)
    assert.equal(result.calls[0].holderDid, ALICE)
  })

  test(`${app}: one request cannot ask for an unbounded number of credentials`, async () => {
    const result = await callStart(app, {
      session: { userId: ALICE },
      body: { claimMode: 'FIXED_HOLDER', holderDid: ALICE, credentials: Array(11).fill(credential) },
    })
    assert.equal(result.status, 400)
    assert.equal(result.calls.length, 0)
  })
}
