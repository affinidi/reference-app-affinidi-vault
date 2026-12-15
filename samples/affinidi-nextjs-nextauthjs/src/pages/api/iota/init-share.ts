import { IotaConfigurationDto } from "@affinidi-tdk/iota-client";
import type { NextApiRequest, NextApiResponse } from "next";
import { initiateDataSharingRequest } from "src/lib/clients/iota";
import { ResponseError } from "src/types/types";
import { z } from "zod";
import { logApiError } from "src/lib/log";

const initShareSchema = z.object({
  configurationId: z.string(),
  queryId: z.string(),
  redirectUri: z.string(),
  nonce: z.string(),
});

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<any | ResponseError>
) {
  // Bad input is the caller's to fix: 400, not a 500 from a thrown parse error.
  const parsed = initShareSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid data sharing request" });
    return;
  }
  try {
    const { configurationId, queryId, redirectUri, nonce } = parsed.data;
    const response = await initiateDataSharingRequest(configurationId, queryId, redirectUri, nonce);
    res.status(200).json(response);
  } catch (error: any) {
    logApiError("api/iota/init-share", error);
    // The failure is between this app and Affinidi, so the browser gets 502 and no upstream status or text.
    res.status(502).json({ message: "Unable to start the data sharing request" });
  }
}
