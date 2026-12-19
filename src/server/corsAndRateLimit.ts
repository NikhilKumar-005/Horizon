export interface IpBucket {
  count: number;
  resetAt: number;
}

const RATE_WINDOW_MS = 60_000;
const MAX_IP_BUCKET_ENTRIES = 1000;

const ipBuckets = new Map<string, IpBucket>();
let dailyCounter = { dateKey: '', count: 0 };

export function resetServerRateLimitsForTests(): void {
  ipBuckets.clear();
  dailyCounter = { dateKey: '', count: 0 };
}

function getAllowedOrigins(
  hostHeader: string | undefined,
  env: Record<string, string | undefined>
): Set<string> {
  const allowed = new Set<string>();
  const rawExplicit = env.ALLOWED_ORIGIN ?? env.CORS_ALLOW_ORIGIN ?? '';
  for (const part of rawExplicit.split(',')) {
    const clean = part.trim().replace(/\/+$/, '');
    if (clean) allowed.add(clean);
  }
  if (env.VERCEL_PROJECT_PRODUCTION_URL?.trim()) {
    allowed.add(`https://${env.VERCEL_PROJECT_PRODUCTION_URL.trim().replace(/\/+$/, '')}`);
  }
  if (env.VERCEL_URL?.trim()) {
    allowed.add(`https://${env.VERCEL_URL.trim().replace(/\/+$/, '')}`);
  }
  if (hostHeader) {
    const cleanHost = hostHeader.trim();
    const isLocal = /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(cleanHost);
    allowed.add(`${isLocal ? 'http' : 'https'}://${cleanHost}`);
  }
  if (env.VERCEL_ENV !== 'production') {
    allowed.add('http://127.0.0.1:5173');
    allowed.add('http://localhost:5173');
    allowed.add('http://127.0.0.1:4173');
    allowed.add('http://localhost:4173');
  }
  return allowed;
}

export function evaluateCorsHeaders(
  originHeader: string | string[] | undefined,
  hostHeader: string | string[] | undefined,
  env: Record<string, string | undefined>
): { allowed: boolean; headers: Record<string, string> } {
  const origin = Array.isArray(originHeader) ? originHeader[0] : originHeader;
  const host = Array.isArray(hostHeader) ? hostHeader[0] : hostHeader;

  if (!origin) {
    return { allowed: true, headers: { Vary: 'Origin' } };
  }

  const normalizedOrigin = origin.trim().replace(/\/+$/, '');
  const allowlist = getAllowedOrigins(host, env);
  if (!allowlist.has(normalizedOrigin)) {
    return { allowed: false, headers: { Vary: 'Origin' } };
  }

  return {
    allowed: true,
    headers: {
      Vary: 'Origin',
      'Access-Control-Allow-Origin': normalizedOrigin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  };
}

export function checkRateAndDailyCap(
  clientIp: string,
  env: Record<string, string | undefined>,
  nowMs = Date.now()
): { allowed: boolean; retryAfterSec?: number; reason?: 'rate_limited' | 'daily_cap_reached' } {
  const perMinCap = Math.max(
    1,
    Number.parseInt(env.HORIZON_RATE_LIMIT_PER_MIN ?? '25', 10) || 25
  );
  const dailyCap = Math.max(
    1,
    Number.parseInt(env.HORIZON_DAILY_LLM_CAP ?? '500', 10) || 500
  );

  if (ipBuckets.size > MAX_IP_BUCKET_ENTRIES) {
    for (const [k, b] of ipBuckets.entries()) {
      if (b.resetAt <= nowMs) ipBuckets.delete(k);
    }
  }

  const existing = ipBuckets.get(clientIp);
  if (!existing || existing.resetAt <= nowMs) {
    ipBuckets.set(clientIp, { count: 1, resetAt: nowMs + RATE_WINDOW_MS });
  } else {
    if (existing.count >= perMinCap) {
      const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - nowMs) / 1000));
      return { allowed: false, retryAfterSec, reason: 'rate_limited' };
    }
    existing.count += 1;
  }

  const todayKey = new Date(nowMs).toISOString().slice(0, 10);
  if (dailyCounter.dateKey !== todayKey) {
    dailyCounter = { dateKey: todayKey, count: 0 };
  }
  if (dailyCounter.count >= dailyCap) {
    return { allowed: false, retryAfterSec: 3600, reason: 'daily_cap_reached' };
  }
  dailyCounter.count += 1;

  return { allowed: true };
}
