import {
  StartIssuanceInput,
  StartIssuanceInputClaimModeEnum,
  StartIssuanceInputDataInnerStatusListDetailsInnerPurposeEnum,
  StartIssuanceInputDataInnerStatusListDetailsInnerStandardEnum,
  StartIssuanceResponse,
} from "@affinidi-tdk/credential-issuance-client";
import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "src/lib/auth/next-auth-options";
import { startIssuance } from "src/lib/clients/credential-issuance";
import { ResponseError } from "src/types/types";
import { z } from "zod";
import { logApiError } from "src/lib/log";

// Upper bound on credentials in one offer, so one request cannot ask for an unbounded number.
const MAX_CREDENTIALS_PER_OFFER = 10;

export const StatusListDetailsInnerSchema = z.object({
  purpose: z.nativeEnum(
    StartIssuanceInputDataInnerStatusListDetailsInnerPurposeEnum
  ),
  standard: z.nativeEnum(
    StartIssuanceInputDataInnerStatusListDetailsInnerStandardEnum
  ),
});

export const MetaDataSchema = z.object({
  expirationDate: z.string().datetime({ offset: true }),
});

export const StartIssuanceInputDataInnerSchema = z.object({
  credentialTypeId: z.string(),
  credentialData: z.record(z.any()),
  statusListDetails: z.array(StatusListDetailsInnerSchema).optional(),
  metaData: MetaDataSchema.optional(),
});

const issuanceStartSchema = z.object({
  claimMode: z.nativeEnum(StartIssuanceInputClaimModeEnum),
  holderDid: z.string().optional(),
  credentials: z
    .array(StartIssuanceInputDataInnerSchema)
    .max(MAX_CREDENTIALS_PER_OFFER),
});

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<StartIssuanceResponse | ResponseError>
) {
  try {
    // Credentials are signed with your project's issuer, so only signed-in users may start an issuance.
    const session = await getServerSession(req, res, authOptions);
    if (!session?.userId) {
      res.status(401).json({ message: "You must be logged in." });
      return;
    }

    const parsed = issuanceStartSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Invalid issuance request" });
      return;
    }
    const { claimMode, holderDid, credentials } = parsed.data;

    // Credentials go to the signed-in user's own DID. Issuing to other holders needs
    // authorization rules of your own on top of this sample.
    if (holderDid && holderDid !== session.userId) {
      res
        .status(403)
        .json({ message: "You can only issue credentials to your own DID." });
      return;
    }
    const holder =
      claimMode == StartIssuanceInputClaimModeEnum.FixedHolder
        ? session.userId
        : holderDid;

    const apiData: StartIssuanceInput = {
      claimMode,
      ...(holder && { holderDid: holder }),
      data: credentials,
    };

    const issuanceResult = await startIssuance(apiData);
    res.status(200).json(issuanceResult);
  } catch (error: any) {
    res.status(500).json({ message: "Unable to start issuance" });
    logApiError("api/issuance/start", error);
  }
}
