import { createHash, randomBytes } from 'crypto'
import fs from 'fs/promises'

// Settings that sign or encrypt sessions. Every copy of a sample needs its own value.
const SECRET_KEYS = ['NEXTAUTH_SECRET', 'DJANGO_SECRET', 'FASTAPI_SECRET', 'FLASK_SECRET', 'STARLETTE_SECRET', 'APP_KEY']

// SHA-256 of the example values that older versions of these samples shipped in .env.example.
// They are public, so a .env that still holds one gets a new value.
export const PUBLISHED_EXAMPLE_SHA256 = new Set([
  'be04c778c7d7bd7d2f70e755dbb0b78438e7a6567e70a224a6f91f4877c7a087',
  '0b5d12538f457de218725a47dc6876de638908e2bb7eb721abd755b4ecbeb442',
])

const unquote = (value) => value.trim().replace(/^(['"])(.*)\1$/, '$2')

const isPublishedExample = (value) => PUBLISHED_EXAMPLE_SHA256.has(createHash('sha256').update(value).digest('hex'))

function newSecret(key) {
  const bytes = randomBytes(32)
  // Laravel expects APP_KEY as base64:<32 random bytes>
  return key === 'APP_KEY' ? `base64:${bytes.toString('base64')}` : `"${bytes.toString('base64url')}"`
}

// One KEY=value line, as dotenv files are written: an optional `export `, spaces around `=`, a
// quoted or bare value, an optional comment after it, and a Windows (CRLF) line end.
const ENV_LINE =
  /^([ \t]*(?:export[ \t]+)?)([A-Z0-9_]+)([ \t]*=[ \t]*)("[^"\r\n]*"|'[^'\r\n]*'|(?:[^\s#]\S*)?(?:[ \t]+[^\s#]\S*)*)([ \t]*(?:#[^\r\n]*)?)(\r?)$/gm

/** Gives every empty or published example secret in a .env file a new random value. Other values and the rest of each line stay. */
export async function fillEmptySecrets(envPath) {
  const text = await fs.readFile(envPath, { encoding: 'utf-8' })
  const updated = text.replace(ENV_LINE, (line, start, key, equals, value, comment, lineEnd) => {
    if (!SECRET_KEYS.includes(key)) return line
    const current = unquote(value)
    if (current !== '' && !isPublishedExample(current)) return line
    // An empty value leaves the comment against the new value: keep a space between them.
    const after = comment && !/^[ \t]/.test(comment) ? ` ${comment}` : comment
    return `${start}${key}${equals}${newSecret(key)}${after}${lineEnd}`
  })
  if (updated !== text) {
    await fs.writeFile(envPath, updated, { encoding: 'utf-8' })
  }
}
