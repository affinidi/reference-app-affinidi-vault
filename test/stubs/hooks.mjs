// Resolve hook for the issuance route tests: the route keeps its real code and zod, while the
// session lookup and the calls to the issuance API go to the stubs in this folder.
const STUBS = {
  'next-auth': 'next-auth.mjs',
  'src/lib/auth/next-auth-options': 'next-auth-options.mjs',
  'src/lib/clients/credential-issuance': 'credential-issuance.mjs',
  'src/types/types': 'types.mjs',
  '@affinidi-tdk/credential-issuance-client': 'credential-issuance-client.mjs',
  'src/lib/clients/iota': 'iota.mjs',
  '@affinidi-tdk/iota-client': 'iota-client.mjs',
}

// Modules the routes import from their own app that the tests run for real.
const OWN_MODULES = { 'src/lib/log': 'src/lib/log.ts' }

export async function resolve(specifier, context, nextResolve) {
  if (context.parentURL?.includes('/src/pages/api/') && STUBS[specifier]) {
    return { url: new URL(STUBS[specifier], import.meta.url).href, shortCircuit: true }
  }
  if (context.parentURL?.includes('/src/pages/api/') && OWN_MODULES[specifier]) {
    const appRoot = context.parentURL.slice(0, context.parentURL.indexOf('/src/pages/api/') + 1)
    return { url: new URL(OWN_MODULES[specifier], appRoot).href, shortCircuit: true }
  }
  return nextResolve(specifier, context)
}
