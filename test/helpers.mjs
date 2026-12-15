import { readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

export const repoRoot = fileURLToPath(new URL('..', import.meta.url))

// Settings that sign or encrypt sessions. Every copy of a sample needs its own value.
export const SECRET_KEYS = ['NEXTAUTH_SECRET', 'DJANGO_SECRET', 'FASTAPI_SECRET', 'FLASK_SECRET', 'STARLETTE_SECRET', 'APP_KEY']

// The session secret that older versions of the samples shipped in .env.example. It is public, so
// every sample must refuse it. Stored encoded so secret scanners do not report this test fixture.
export const PUBLISHED_EXAMPLE_SECRET = Buffer.from('dGhpcy1pcy12ZXJ5LXNlY3JldC1kb250LXRlbGwtYW55b25l', 'base64').toString('utf-8')

// Every example value that older versions of the samples shipped in .env.example: the session
// secret above and the Laravel APP_KEY. Encoded for the same reason.
export const PUBLISHED_EXAMPLE_VALUES = [
  PUBLISHED_EXAMPLE_SECRET,
  Buffer.from('YmFzZTY0OnRxQTJmeUR6dUFSaHhjVkZxbm4vUk55aG44SERZSnNBdTBvb0lPdis1MFk9', 'base64').toString('utf-8'),
]

// The Python interpreter the tests start: PYTHON when set (a Windows install has no python3), else python3.
export const PYTHON = process.env.PYTHON ?? 'python3'

export const unquote = (value) => value.trim().replace(/^(['"])(.*)\1$/, '$2')

export function findEnvExamples(dir = repoRoot, found = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.git', 'vendor', '.next'].includes(entry.name)) continue
    const path = join(dir, entry.name)
    if (entry.isDirectory()) findEnvExamples(path, found)
    else if (entry.name === '.env.example') found.push(relative(repoRoot, path))
  }
  return found.sort()
}
