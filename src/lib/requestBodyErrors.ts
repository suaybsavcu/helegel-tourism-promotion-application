/**
 * Maps errors raised by `express.json()` (body-parser) to a JSON API response.
 *
 * Without this, a malformed or oversized request body reaches Express's default
 * error handler, which answers with an HTML page (and a stack trace outside
 * production). API clients such as the planner UI call `res.json()` on every
 * response, so they would fail with a parse error instead of seeing what was wrong.
 * Kept free of Express imports so it can be unit-tested directly.
 */
export type RequestBodyErrorCode = 'INVALID_JSON' | 'PAYLOAD_TOO_LARGE' | 'INVALID_BODY';

export interface RequestBodyErrorResponse {
  status: number;
  code: RequestBodyErrorCode;
  error: string;
}

/** `err.type` values set by body-parser for request body failures. */
const BODY_PARSER_TYPES = new Set([
  'entity.parse.failed',
  'entity.too.large',
  'entity.verify.failed',
  'request.aborted',
  'request.size.invalid',
  'charset.unsupported',
  'encoding.unsupported',
]);

/**
 * Returns a JSON-friendly response for body-parser errors, or `null` when `err`
 * did not come from parsing the request body (so it can be passed on).
 */
export function classifyRequestBodyError(err: unknown): RequestBodyErrorResponse | null {
  if (!err || typeof err !== 'object') return null;
  const { type, status } = err as { type?: unknown; status?: unknown };
  if (typeof type !== 'string' || !BODY_PARSER_TYPES.has(type)) return null;

  if (type === 'entity.parse.failed') {
    return { status: 400, code: 'INVALID_JSON', error: 'Request body is not valid JSON.' };
  }
  if (type === 'entity.too.large') {
    return { status: 413, code: 'PAYLOAD_TOO_LARGE', error: 'Request body is too large.' };
  }
  const httpStatus = typeof status === 'number' && status >= 400 && status < 500 ? status : 400;
  return { status: httpStatus, code: 'INVALID_BODY', error: 'Request body could not be read.' };
}
