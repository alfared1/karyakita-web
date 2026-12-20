/**
 * Pembatas percobaan sederhana di memori (per instance server).
 * Cukup untuk menahan tebak-tebakan kode akses / PIN secara massal.
 */
type Bucket = { count: number; resetAt: number };

declare global {
  var kkRateBuckets: Map<string, Bucket> | undefined;
}

function buckets(): Map<string, Bucket> {
  globalThis.kkRateBuckets ??= new Map();
  return globalThis.kkRateBuckets;
}

/** true = masih boleh; false = sudah melewati batas. */
export function hitRateLimit(key: string, limit: number, windowMs: number): boolean {
  const map = buckets();
  const now = Date.now();
  if (map.size > 5000) {
    for (const [k, b] of map) if (b.resetAt <= now) map.delete(k);
  }
  const b = map.get(key);
  if (!b || b.resetAt <= now) {
    map.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  b.count += 1;
  return b.count <= limit;
}

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] || req.headers.get("x-real-ip") || "unknown").trim();
}
