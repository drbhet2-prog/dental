const requestLog = new Map<string, number[]>();

/**
 * Sliding-window in-memory rate limiter for AI chat endpoints.
 */
export function checkRateLimit(
  key: string,
  maxRequests = 20,
  windowMs = 60_000
): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const timestamps = (requestLog.get(key) ?? []).filter((t) => now - t < windowMs);

  if (timestamps.length >= maxRequests) {
    requestLog.set(key, timestamps);
    return { allowed: false, remaining: 0 };
  }

  timestamps.push(now);
  requestLog.set(key, timestamps);
  return { allowed: true, remaining: maxRequests - timestamps.length };
}
