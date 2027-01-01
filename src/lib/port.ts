/**
 * Parses the PORT env value for the HTTP server.
 *
 * `Number(process.env.PORT) || 3000` silently falls back to 3000 on typos such as
 * "80a" or "3000 " with a stray unit, and passes out-of-range values like "70000"
 * to `app.listen`, which then crashes with a low-level RangeError. This helper
 * fails fast with a clear message instead, so a misconfigured deploy is obvious.
 *
 * - unset / empty        -> fallback (default 3000)
 * - "1" ... "65535"      -> that port
 * - anything else        -> throws an Error naming the bad value
 */
export const DEFAULT_PORT = 3000;

export function parsePort(value: string | undefined, fallback = DEFAULT_PORT): number {
  const v = (value ?? '').trim();
  if (v === '') return fallback;
  if (!/^\d+$/.test(v)) {
    throw new Error(`Invalid PORT "${value}": expected an integer between 1 and 65535.`);
  }
  const port = Number(v);
  if (port < 1 || port > 65535) {
    throw new Error(`Invalid PORT "${value}": expected an integer between 1 and 65535.`);
  }
  return port;
}
