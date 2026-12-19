import type { ZodType } from 'zod';
import {
  checkRateAndDailyCap,
  evaluateCorsHeaders,
  resetServerRateLimitsForTests,
} from './corsAndRateLimit';

export {
  checkRateAndDailyCap,
  evaluateCorsHeaders,
  resetServerRateLimitsForTests,
};

export const MAX_BODY_BYTES = 32 * 1024;
const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

export interface ServerlessReq extends AsyncIterable<string | Uint8Array> {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  socket?: { remoteAddress?: string };
}

export interface ServerlessRes {
  statusCode: number;
  setHeader: (name: string, value: string | number | readonly string[]) => unknown;
  end: (chunk?: string) => unknown;
  status?: (code: number) => ServerlessRes;
  json?: (payload: unknown) => void;
}

export interface ApiAuditEvent {
  event: 'api_request';
  route: string;
  status: number;
  reason?: string;
  provider?: string;
  durationMs: number;
}

function byteLengthUtf8(text: string): number {
  return textEncoder.encode(text).length;
}

export function sendApiJson(
  res: ServerlessRes,
  statusCode: number,
  payload: unknown,
  extraHeaders?: Record<string, string>
): void {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) {
      res.setHeader(k, v);
    }
  }
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    const nextRes = res.status(statusCode);
    if (typeof nextRes.json === 'function') {
      nextRes.json(payload);
      return;
    }
  }
  res.statusCode = statusCode;
  res.end(JSON.stringify(payload));
}

function resolveClientIp(req: ServerlessReq): string {
  const fwd = req.headers['x-forwarded-for'];
  const raw = Array.isArray(fwd) ? fwd[0] : fwd;
  if (typeof raw === 'string' && raw.trim()) {
    return raw.split(',')[0].trim();
  }
  return req.socket?.remoteAddress ?? 'unknown';
}

export async function readBoundedJsonBody(req: ServerlessReq): Promise<
  | { ok: true; data: unknown }
  | { ok: false; status: 400 | 413 }
> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      if (byteLengthUtf8(req.body) > MAX_BODY_BYTES) {
        return { ok: false, status: 413 };
      }
      try {
        return { ok: true, data: JSON.parse(req.body) };
      } catch {
        return { ok: false, status: 400 };
      }
    }
    if (byteLengthUtf8(JSON.stringify(req.body ?? {})) > MAX_BODY_BYTES) {
      return { ok: false, status: 413 };
    }
    return { ok: true, data: req.body };
  }

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  for await (const chunk of req) {
    const bytes = typeof chunk === 'string' ? textEncoder.encode(chunk) : chunk;
    totalBytes += bytes.byteLength;
    if (totalBytes > MAX_BODY_BYTES) {
      return { ok: false, status: 413 };
    }
    chunks.push(bytes);
  }
  const combined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const part of chunks) {
    combined.set(part, offset);
    offset += part.byteLength;
  }
  const raw = textDecoder.decode(combined).trim();
  if (!raw) return { ok: true, data: {} };
  try {
    return { ok: true, data: JSON.parse(raw) };
  } catch {
    return { ok: false, status: 400 };
  }
}

export async function handleProtectedPostEndpoint<TBody>(options: {
  route: string;
  req: ServerlessReq;
  res: ServerlessRes;
  schema: ZodType<TBody>;
  env: Record<string, string | undefined>;
  execute: (body: TBody, env: Record<string, string | undefined>) => Promise<object>;
}): Promise<void> {
  const startedAt = Date.now();
  const { route, req, res, schema, env, execute } = options;

  const logEvent = (status: number, extra?: { reason?: string; provider?: string }) => {
    const entry: ApiAuditEvent = {
      event: 'api_request',
      route,
      status,
      ...(extra?.reason ? { reason: extra.reason } : {}),
      ...(extra?.provider ? { provider: extra.provider } : {}),
      durationMs: Date.now() - startedAt,
    };
    console.info(JSON.stringify(entry));
  };

  const cors = evaluateCorsHeaders(req.headers.origin, req.headers.host, env);
  if (!cors.allowed) {
    logEvent(403, { reason: 'forbidden_origin' });
    sendApiJson(
      res,
      403,
      { fallback: true, error: 'Request origin is not permitted.' },
      cors.headers
    );
    return;
  }

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    for (const [k, v] of Object.entries(cors.headers)) {
      res.setHeader(k, v);
    }
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    logEvent(405, { reason: 'method_not_allowed' });
    sendApiJson(
      res,
      405,
      { fallback: true, reason: 'method_not_allowed', error: 'Method not allowed.' },
      { ...cors.headers, Allow: 'POST, OPTIONS' }
    );
    return;
  }

  const limit = checkRateAndDailyCap(resolveClientIp(req), env);
  if (!limit.allowed) {
    logEvent(429, { reason: limit.reason });
    sendApiJson(
      res,
      429,
      {
        fallback: true,
        reason: limit.reason,
        error: 'Request cap reached; falling back cleanly to offline script.',
      },
      { ...cors.headers, 'Retry-After': String(limit.retryAfterSec ?? 60) }
    );
    return;
  }

  const bodyRead = await readBoundedJsonBody(req);
  if (!bodyRead.ok) {
    logEvent(bodyRead.status, { reason: 'invalid_request' });
    sendApiJson(
      res,
      bodyRead.status,
      {
        fallback: true,
        reason: 'invalid_request',
        error: bodyRead.status === 413 ? 'Request payload exceeds size limit.' : 'Invalid request payload.',
      },
      cors.headers
    );
    return;
  }

  const parsed = schema.safeParse(bodyRead.data);
  if (!parsed.success) {
    logEvent(400, { reason: 'invalid_request' });
    sendApiJson(
      res,
      400,
      { fallback: true, reason: 'invalid_request', error: 'Invalid request parameters.' },
      cors.headers
    );
    return;
  }

  try {
    const result = (await execute(parsed.data, env)) as Record<string, unknown>;
    logEvent(200, {
      reason: typeof result.reason === 'string' ? result.reason : undefined,
      provider: typeof result.provider === 'string' ? result.provider : undefined,
    });
    sendApiJson(res, 200, result, cors.headers);
  } catch {
    logEvent(200, { reason: 'upstream_error' });
    sendApiJson(
      res,
      200,
      { fallback: true, reason: 'upstream_error' },
      cors.headers
    );
  }
}
