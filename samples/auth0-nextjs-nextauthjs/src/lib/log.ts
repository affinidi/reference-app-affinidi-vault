/**
 * Logs why a call to an Affinidi API failed: its message and, when there is one, its HTTP status.
 * Never the error object itself, which can hold the whole request, including the project token
 * in its Authorization header.
 */
export function logApiError(context: string, error: unknown): void {
  const failure = error as
    | { message?: unknown; httpStatusCode?: unknown; statusCode?: unknown; response?: { status?: unknown } }
    | undefined;
  const message = typeof failure?.message === "string" ? failure.message : String(error);
  const status = failure?.response?.status ?? failure?.httpStatusCode ?? failure?.statusCode;
  console.log(`${context}: ${message}${typeof status === "number" ? ` (HTTP ${status})` : ""}`);
}
