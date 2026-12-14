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

/** Gives every empty or published example secret in a .env file a new random value. Other values stay. */
export async function fillEmptySecrets(envPath) {
  const text = await fs.readFile(envPath, { encoding: 'utf-8' })
  const updated = text.replace(/^([A-Z0-9_]+)=(.*)$/gm, (line, key, value) => {
    if (!SECRET_KEYS.includes(key)) return line
    const current = unquote(value)
    return current === '' || isPublishedExample(current) ? `${key}=${newSecret(key)}` : line
  })
  if (updated !== text) {
    await fs.writeFile(envPath, updated, { encoding: 'utf-8' })
  }
}
