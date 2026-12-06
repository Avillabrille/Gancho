import "server-only";

/**
 * Basic abuse protection for the public demo.
 *
 * - Per IP: at most PER_IP_LIMIT requests every PER_IP_WINDOW_MS.
 * - Global: at most DAILY_REQUEST_LIMIT requests per UTC day.
 *
 * IMPORTANT: counters live in this server instance's memory. On serverless
 * hosting each instance has its own counters and they reset on cold start, so
 * this is a speed bump, not a hard budget. The real spending cap is the monthly
 * spend limit you set in the Claude Console (see README).
 */

const PER_IP_LIMIT = Number(process.env.PER_IP_LIMIT ?? 8);
const PER_IP_WINDOW_MS = 10 * 60 * 1000;
const DAILY_REQUEST_LIMIT = Number(process.env.DAILY_REQUEST_LIMIT ?? 300);

const hitsByIp = new Map<string, number[]>();
let day = utcDay();
let dailyCount = 0;

function utcDay(): string {
  return new Date().toISOString().slice(0, 10);
}

export type LimitResult =
  | { ok: true }
  | { ok: false; reason: "ip" | "daily"; retryAfterSeconds: number };

export function checkLimit(ip: string): LimitResult {
  const now = Date.now();

  const today = utcDay();
  if (today !== day) {
    day = today;
    dailyCount = 0;
  }
  if (dailyCount >= DAILY_REQUEST_LIMIT) {
    const tomorrow = new Date(`${today}T00:00:00Z`).getTime() + 86_400_000;
    return { ok: false, reason: "daily", retryAfterSeconds: Math.ceil((tomorrow - now) / 1000) };
  }

  const recent = (hitsByIp.get(ip) ?? []).filter((t) => now - t < PER_IP_WINDOW_MS);
  if (recent.length >= PER_IP_LIMIT) {
    hitsByIp.set(ip, recent);
    return {
      ok: false,
      reason: "ip",
      retryAfterSeconds: Math.ceil((PER_IP_WINDOW_MS - (now - recent[0])) / 1000),
    };
  }

  recent.push(now);
  hitsByIp.set(ip, recent);
  dailyCount += 1;

  // Keep the map from growing without bound.
  if (hitsByIp.size > 5000) {
    for (const [key, times] of hitsByIp) {
      if (times.every((t) => now - t >= PER_IP_WINDOW_MS)) hitsByIp.delete(key);
    }
  }
  return { ok: true };
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}
