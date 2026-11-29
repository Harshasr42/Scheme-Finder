import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// Optional Upstash Redis. Serverless instances don't share memory, so caching and
// rate limiting only happen when Redis is configured; otherwise both are skipped.
// Accepts Upstash's own variable names and the ones the Vercel Marketplace integration sets.
const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;

const CACHE_TTL_SECONDS = 60 * 60 * 24; // scheme data changes slowly
const limiters = new Map<string, Ratelimit>();

/** Per-IP sliding window. Returns true when the request may proceed. Fails open if Redis errors. */
export async function allowRequest(route: string, ip: string, perMinute: number): Promise<boolean> {
  if (!redis) return true;
  let limiter = limiters.get(route);
  if (!limiter) {
    limiter = new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(perMinute, "60 s"), prefix: `rl:${route}` });
    limiters.set(route, limiter);
  }
  try {
    return (await limiter.limit(ip)).success;
  } catch (error) {
    console.error(`[ratelimit:${route}] Redis error, allowing request`, error);
    return true;
  }
}

async function hashKey(input: unknown): Promise<string> {
  const bytes = new TextEncoder().encode(JSON.stringify(input));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Returns a cached value for `input`, or computes, stores and returns it. Cache errors never fail the request.
 * `shouldCache` can veto storing a result (e.g. degraded fallback results).
 */
export async function cached<T>(
  namespace: string,
  input: unknown,
  compute: () => Promise<T>,
  shouldCache: (value: T) => boolean = () => true,
): Promise<T> {
  if (!redis) return compute();
  const key = `cache:${namespace}:${await hashKey(input)}`;
  try {
    const hit = await redis.get<T>(key);
    if (hit !== null) return hit;
  } catch (error) {
    console.error(`[cache:${namespace}] read failed`, error);
  }
  const value = await compute();
  if (!shouldCache(value)) return value;
  try {
    // Awaited: a serverless instance can be frozen right after the response, dropping un-awaited writes.
    await redis.set(key, value, { ex: CACHE_TTL_SECONDS });
  } catch (error) {
    console.error(`[cache:${namespace}] write failed`, error);
  }
  return value;
}
