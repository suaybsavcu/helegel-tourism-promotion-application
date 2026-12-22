/**
 * JSON answer for requests under `/api` that match no route.
 *
 * In production the SPA fallback (`app.get('*')`) would otherwise answer an unknown
 * `GET /api/...` with `index.html` and status 200, and in development Vite does the
 * same. API clients then fail with a JSON parse error instead of a clear 404.
 * A known path called with the wrong method gets `405` and an `Allow` list.
 * Kept free of Express imports so it can be unit-tested directly.
 */
export type ApiNotFoundCode = 'NOT_FOUND' | 'METHOD_NOT_ALLOWED';

export interface ApiNotFoundResponse {
  status: 404 | 405;
  code: ApiNotFoundCode;
  error: string;
  /** Methods the path supports; set only for 405 (send as the `Allow` header). */
  allow?: string[];
}

/** API routes registered in server.ts: full path -> allowed methods. */
export const API_ROUTES: Readonly<Record<string, readonly string[]>> = {
  '/api/health': ['GET'],
  '/api/plan-itinerary': ['POST'],
};

/**
 * Builds the response for an unmatched `/api` request. `path` is the full request
 * path (e.g. `req.originalUrl` without the query string); a trailing slash is ignored.
 */
export function apiNotFound(
  method: string,
  path: string,
  routes: Readonly<Record<string, readonly string[]>> = API_ROUTES,
): ApiNotFoundResponse {
  const normalized = path.length > 1 ? path.replace(/\/+$/, '') : path;
  const allowed = routes[normalized];
  if (allowed && !allowed.includes(method.toUpperCase())) {
    return {
      status: 405,
      code: 'METHOD_NOT_ALLOWED',
      error: `Method ${method.toUpperCase()} is not allowed for ${normalized}.`,
      allow: [...allowed],
    };
  }
  return { status: 404, code: 'NOT_FOUND', error: `No API route for ${method.toUpperCase()} ${normalized}.` };
}
