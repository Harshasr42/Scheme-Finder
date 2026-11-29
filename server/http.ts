import type { z } from "zod";
import type { ApiErrorCode, ApiResult } from "../shared/schemas.js";
import { ConfigError } from "./gemini.js";
import { allowRequest } from "./store.js";

const MAX_BODY_BYTES = 32 * 1024;

const STATUS: Record<ApiErrorCode, number> = {
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
  RATE_LIMITED: 429,
  UPSTREAM_ERROR: 502,
  CONFIG_ERROR: 500,
  NETWORK_ERROR: 503,
};

/** Thrown by a handler when the requested item doesn't exist; mapped to 404. */
export class NotFoundError extends Error {}

export function fail(code: ApiErrorCode, message: string): Response {
  const body: ApiResult<never> = { ok: false, error: { code, message } };
  return Response.json(body, { status: STATUS[code] });
}

function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0].trim() || request.headers.get("x-real-ip") || "unknown";
}

function upstreamStatus(error: unknown): number | undefined {
  const status = (error as { status?: unknown })?.status;
  return typeof status === "number" ? status : undefined;
}

/** Logs status + message of a failed request (visible in the `npm start` terminal and Vercel logs). Never logs the key. */
function logError(route: string, error: unknown): void {
  const key = process.env.GEMINI_API_KEY;
  let message = error instanceof Error ? error.message : String(error);
  if (key) message = message.split(key).join("[REDACTED]");
  message = message.replace(/AIza[0-9A-Za-z_-]{20,}/g, "[REDACTED]");
  console.error(`[api:${route}] model=${process.env.GEMINI_MODEL || "default"} status=${upstreamStatus(error) ?? "n/a"} ${message}`);
}

/**
 * Shared POST pipeline for /api/* handlers: method check → rate limit → body size → JSON → zod → run → JSON response.
 * Every failure maps to a typed ApiResult error; nothing is swallowed.
 */
export async function handleJsonPost<S extends z.ZodType, T>(
  request: Request,
  options: { route: string; perMinute: number; schema: S; run: (input: z.output<S>) => Promise<T> },
): Promise<Response> {
  if (request.method !== "POST") {
    return new Response(null, { status: 405, headers: { Allow: "POST" } });
  }

  if (!(await allowRequest(options.route, clientIp(request), options.perMinute))) {
    return fail("RATE_LIMITED", "Too many requests. Please wait a minute and try again.");
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return fail("BAD_REQUEST", "Request is too large.");

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return fail("BAD_REQUEST", "Request body must be valid JSON.");
  }

  const parsed = options.schema.safeParse(json);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return fail("BAD_REQUEST", `Invalid ${issue.path.join(".") || "request"}: ${issue.message}`);
  }

  try {
    const body: ApiResult<T> = { ok: true, data: await options.run(parsed.data) };
    return Response.json(body);
  } catch (error) {
    if (error instanceof NotFoundError) return fail("NOT_FOUND", error.message);
    logError(options.route, error);
    if (error instanceof ConfigError) return fail("CONFIG_ERROR", "The server is not configured. Please contact the site owner.");
    if (upstreamStatus(error) === 429) return fail("UPSTREAM_ERROR", "The AI service is busy right now. Please try again in a minute.");
    return fail("UPSTREAM_ERROR", "The AI service couldn't complete this request. Please try again.");
  }
}
