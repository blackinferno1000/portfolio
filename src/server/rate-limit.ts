// Sliding-window, in-memory rate limiter: keeps each key's recent request
// times and blocks when any window is full. Per server instance and reset on
// restart — enough to stop casual abuse of a portfolio endpoint.
type Window = { limit: number; ms: number };

export function createRateLimiter(windows: Window[]) {
  const hits = new Map<string, number[]>();
  const longest = Math.max(...windows.map((w) => w.ms));
  let lastSweep = 0;

  // Drop keys with no requests inside the longest window, so callers that
  // never come back don't stay in memory forever.
  function sweep(now: number) {
    if (now - lastSweep < 60_000) return;
    lastSweep = now;
    for (const [key, times] of hits) {
      if (!times.some((t) => now - t < longest)) hits.delete(key);
    }
  }

  function allow(key: string, now = Date.now()): boolean {
    sweep(now);
    const recent = (hits.get(key) ?? []).filter((t) => now - t < longest);
    const blocked = windows.some(
      (w) => recent.filter((t) => now - t < w.ms).length >= w.limit,
    );
    // Blocked requests aren't recorded, so hammering doesn't extend a lockout
    if (!blocked) recent.push(now);
    if (recent.length) hits.set(key, recent);
    else hits.delete(key);
    return !blocked;
  }

  return { allow, size: () => hits.size };
}
