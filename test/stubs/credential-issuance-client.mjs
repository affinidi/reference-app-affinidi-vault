import { createRequire } from 'node:module'

// The real enums from the published client; the interface names exist only so the import resolves.
const client = createRequire(import.meta.url)('@affinidi-tdk/credential-issuance-client')

export const {
  StartIssuanceInputClaimModeEnum,
  StartIssuanceInputDataInnerStatusListDetailsInnerPurposeEnum,
  StartIssuanceInputDataInnerStatusListDetailsInnerStandardEnum,
  ChangeCredentialStatusInputChangeReasonEnum,
} = client
export const StartIssuanceInput = undefined
export const StartIssuanceResponse = undefined
export const FlowData = undefined
export const ListIssuanceRecordResponse = undefined
