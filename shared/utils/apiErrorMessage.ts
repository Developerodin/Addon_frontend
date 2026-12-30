/**
 * Readable text from a service error. Some services throw `HTTP 400: {"code":400,"message":"..."}`,
 * so this returns only the `message` part when it is there.
 * @param error - Caught error
 * @param fallback - Text to show when the error has no message
 */
export function apiErrorMessage(error: unknown, fallback: string): string {
  if (!(error instanceof Error) || !error.message) return fallback;
  const body = /^HTTP \d+: (\{[\s\S]*\})$/.exec(error.message)?.[1];
  if (!body) return error.message;
  try {
    const parsed = JSON.parse(body) as { message?: unknown };
    return typeof parsed.message === "string" && parsed.message ? parsed.message : fallback;
  } catch {
    // Body was not JSON, so the raw text is the best we have.
    return error.message;
  }
}
