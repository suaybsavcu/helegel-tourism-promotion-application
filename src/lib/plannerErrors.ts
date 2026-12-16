/**
 * Maps errors thrown while calling the AI planner to a stable HTTP response.
 *
 * Raw upstream error messages can contain request details, quota project ids or
 * other internals, so they are only logged server-side; clients receive a short
 * generic message plus a machine-readable `code` the UI can branch on.
 */
export type PlannerErrorCode = 'UPSTREAM_RATE_LIMITED' | 'UPSTREAM_AUTH_FAILED' | 'UPSTREAM_TIMEOUT' | 'INTERNAL_ERROR';

export interface PlannerErrorResponse {
  status: number;
  code: PlannerErrorCode;
  error: string;
}

function errorText(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === 'string') return err;
  return '';
}

function errorStatus(err: unknown): number | undefined {
  if (err && typeof err === 'object') {
    const status = (err as { status?: unknown }).status;
    if (typeof status === 'number') return status;
  }
  return undefined;
}

export function classifyPlannerError(err: unknown): PlannerErrorResponse {
  const status = errorStatus(err);
  const text = errorText(err);

  if (status === 429 || /\bRESOURCE_EXHAUSTED\b|\b429\b/.test(text)) {
    return {
      status: 429,
      code: 'UPSTREAM_RATE_LIMITED',
      error: 'The AI planner is busy right now. Please try again in a minute.',
    };
  }
  if (status === 401 || status === 403 || /\bAPI_KEY_INVALID\b|\bPERMISSION_DENIED\b|\b40[13]\b/.test(text)) {
    return {
      status: 503,
      code: 'UPSTREAM_AUTH_FAILED',
      error: 'The AI planner is not available: the server API key was rejected.',
    };
  }
  if (status === 504 || (err instanceof Error && err.name === 'AbortError') || /\bDEADLINE_EXCEEDED\b|timed? ?out/i.test(text)) {
    return {
      status: 504,
      code: 'UPSTREAM_TIMEOUT',
      error: 'The AI planner took too long to respond. Please try again.',
    };
  }
  return { status: 500, code: 'INTERNAL_ERROR', error: 'Unexpected server error while planning the itinerary.' };
}
