/**
 * Parses the TRUST_PROXY env value into Express's `trust proxy` setting.
 *
 * Behind a reverse proxy (Cloud Run, nginx, a load balancer) `req.ip` is the proxy's
 * address, so every visitor would share one planner rate-limit bucket. Trusting the
 * proxy makes Express read the client IP from `X-Forwarded-For`. That header is
 * client-controlled, so it is only trusted when explicitly configured:
 *
 * - unset / empty / "false" -> false (default; `req.ip` is the socket address)
 * - "true"                  -> true (trust every hop; only when the app is never reachable directly)
 * - "1", "2", ...           -> number of proxy hops to trust (recommended: "1" on Cloud Run)
 * - anything else           -> passed through as Express subnet list, e.g. "loopback, 10.0.0.0/8"
 */
export type TrustProxySetting = boolean | number | string;

export function parseTrustProxy(value: string | undefined): TrustProxySetting {
  const v = (value ?? '').trim();
  if (v === '' || v.toLowerCase() === 'false') return false;
  if (v.toLowerCase() === 'true') return true;
  if (/^\d+$/.test(v)) {
    const hops = Number(v);
    return hops === 0 ? false : hops;
  }
  return v;
}
