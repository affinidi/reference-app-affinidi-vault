import { createHash } from "crypto";

// Required envs for Affinidi Login
const requiredEnvs: string[] = [
  "NEXT_PUBLIC_SOCIAL_CONNECTOR_NAME",
  "NEXTAUTH_URL",
  "NEXTAUTH_SECRET",
  "PROVIDER_CLIENT_ID",
  "PROVIDER_CLIENT_SECRET",
  "PROVIDER_ISSUER",
];
const missingEnvs = requiredEnvs.filter((name) => !process.env[name]);
if (missingEnvs.length !== 0) {
  throw new Error(
    `Required environment secrets are not provided: ${missingEnvs.join(
      ", ",
    )}. Please check README file.`,
  );
}

// Older versions of this sample shipped an example NEXTAUTH_SECRET in .env.example. That value is
// public, so refuse to start with it.
const PUBLISHED_EXAMPLE_SECRET_SHA256 =
  "be04c778c7d7bd7d2f70e755dbb0b78438e7a6567e70a224a6f91f4877c7a087";
if (
  createHash("sha256").update(process.env.NEXTAUTH_SECRET!).digest("hex") ===
  PUBLISHED_EXAMPLE_SECRET_SHA256
) {
  throw new Error(
    "NEXTAUTH_SECRET is the public example value. Set a unique random value, for example with: openssl rand -base64 32"
  );
}

export const socialConnectorName =
  process.env.NEXT_PUBLIC_SOCIAL_CONNECTOR_NAME!;
export const providerClientId = process.env.PROVIDER_CLIENT_ID!;
export const providerClientSecret = process.env.PROVIDER_CLIENT_SECRET!;
export const providerIssuer = process.env.PROVIDER_ISSUER!;

// Optional envs for credential issuance and Affinidi Iota Framework
export const projectId = process.env.PROJECT_ID!;
export const tokenId = process.env.TOKEN_ID!;
export const privateKey = process.env.PRIVATE_KEY!;
export const publicKey = process.env.PUBLIC_KEY!;
export const keyId = process.env.KEY_ID!;
export const passphrase = process.env.PASSPHRASE!;

export function personalAccessTokenConfigured(): boolean {
  return (
    projectId !== undefined &&
    tokenId !== undefined &&
    privateKey !== undefined &&
    publicKey !== undefined
  );
}

// TODO remove
export const apiGatewayUrl = process.env.API_GATEWAY_URL!;
export const tokenEndpoint = process.env.TOKEN_ENDPOINT!;
