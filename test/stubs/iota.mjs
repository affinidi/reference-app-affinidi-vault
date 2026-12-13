// The error tests set globalThis.upstreamError to what the Iota API "throws".
export async function initiateDataSharingRequest() {
  throw globalThis.upstreamError
}

export async function fetchIotaVpResponse() {
  throw globalThis.upstreamError
}
