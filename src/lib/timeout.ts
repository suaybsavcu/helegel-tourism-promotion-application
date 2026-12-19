/**
 * Runs an abortable async task with a deadline.
 *
 * The task receives an AbortSignal (pass it to the SDK so the HTTP request is really
 * cancelled). If the deadline passes first, the signal is aborted and the returned
 * promise rejects with an Error named `AbortError`, which `classifyPlannerError`
 * maps to 504 / UPSTREAM_TIMEOUT. Without this, a hung upstream call would keep the
 * client waiting until the browser or proxy gives up.
 */
export async function withTimeout<T>(task: (signal: AbortSignal) => Promise<T>, timeoutMs: number): Promise<T> {
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new RangeError(`timeoutMs must be a positive number, got ${timeoutMs}`);
  }
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      const err = new Error(`Request timed out after ${timeoutMs} ms`);
      err.name = 'AbortError';
      controller.abort(err);
      reject(err);
    }, timeoutMs);
  });
  try {
    return await Promise.race([task(controller.signal), deadline]);
  } finally {
    clearTimeout(timer);
  }
}
