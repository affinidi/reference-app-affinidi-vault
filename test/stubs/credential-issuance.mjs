// Records every call the route would make to the issuance API.
export async function startIssuance(input) {
  globalThis.issuanceCalls.push(input)
  return { credentialOfferUri: 'https://issuer.example/offer', issuanceId: 'issuance-1', expiresIn: 600 }
}

// The error tests set globalThis.upstreamError to what the issuance API "throws".
export async function listIssuanceDataRecords() {
  throw globalThis.upstreamError
}

export async function changeCredentialStatus() {
  throw globalThis.upstreamError
}
