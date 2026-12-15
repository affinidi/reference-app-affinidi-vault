import type { NextApiRequest, NextApiResponse } from "next";
import { fetchIotaVpResponse } from "src/lib/clients/iota";
import { ResponseError } from "src/types/types";
import { z } from "zod";
import { logApiError } from "src/lib/log";

const responseSchema = z.object({
  configurationId: z.string(),
  correlationId: z.string(),
  transactionId: z.string(),
  responseCode: z.string(),
});

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<any | ResponseError>
) {
  // Bad input is the caller's to fix: 400, not a 500 from a thrown parse error.
  const parsed = responseSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid data sharing response" });
    return;
  }
  try {
    const { responseCode, configurationId, correlationId, transactionId } = parsed.data;
    const response = await fetchIotaVpResponse(configurationId, correlationId, transactionId, responseCode);
    res.status(200).json(response);
  } catch (error: any) {
    logApiError("api/iota/iota-response", error);
    // The failure is between this app and Affinidi, so the browser gets 502 and no upstream status or text.
    res.status(502).json({ message: "Unable to fetch the data sharing response" });
  }
}
