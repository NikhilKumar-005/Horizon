import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  checkRateAndDailyCap,
  evaluateCorsHeaders,
  handleProtectedPostEndpoint,
  resetServerRateLimitsForTests,
  type ServerlessReq,
  type ServerlessRes,
} from '../httpGuard';
import { chatRequestSchema, guideRequestSchema } from '../schemas';

function createMockReq(options: {
  method?: string;
  body?: string;
  headers?: Record<string, string>;
}): ServerlessReq {
  const raw = options.body ?? '{}';
  const req: ServerlessReq = {
    method: options.method ?? 'POST',
    headers: options.headers ?? {},
    socket: { remoteAddress: '203.0.113.9' },
    async *[Symbol.asyncIterator]() {
      yield new TextEncoder().encode(raw);
    },
  };
  return req;
}

function createMockRes(): {
  res: ServerlessRes;
  getStatus: () => number;
  getHeaders: () => Record<string, string>;
  getJson: () => Record<string, unknown>;
} {
  const headers: Record<string, string> = {};
  let status = 200;
  let bodyText = '';
  const res: ServerlessRes = {
    statusCode: 200,
    setHeader(k: string, v: string | number | readonly string[]) {
      headers[k.toLowerCase()] = Array.isArray(v) ? v.join(',') : String(v);
      return this;
    },
    status(code: number) {
      status = code;
      this.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      bodyText = JSON.stringify(payload);
    },
    end(chunk?: string) {
      status = this.statusCode;
      if (chunk) bodyText = chunk;
    },
  };

  return {
    res,
    getStatus: () => status,
    getHeaders: () => headers,
    getJson: () => (bodyText ? (JSON.parse(bodyText) as Record<string, unknown>) : {}),
  };
}

describe('Serverless endpoint security & Zod validation', () => {
  beforeEach(() => {
    resetServerRateLimitsForTests();
  });

  it('rejects non-POST methods cleanly with 405 and Allow header', async () => {
    const req = createMockReq({ method: 'GET' });
    const mock = createMockRes();
    await handleProtectedPostEndpoint({
      route: '/api/guide',
      req,
      res: mock.res,
      schema: guideRequestSchema,
      env: {},
      execute: async () => ({ fallback: true }),
    });

    expect(mock.getStatus()).toBe(405);
    expect(mock.getHeaders().allow).toBe('POST, OPTIONS');
  });

  it('enforces strict CORS origins when Origin header is present', async () => {
    const denied = evaluateCorsHeaders('https://attacker.invalid', 'horizon.vercel.app', {
      VERCEL_ENV: 'production',
      ALLOWED_ORIGIN: 'https://horizon.vercel.app',
    });
    expect(denied.allowed).toBe(false);

    const allowed = evaluateCorsHeaders('https://horizon.vercel.app', 'horizon.vercel.app', {
      VERCEL_ENV: 'production',
      ALLOWED_ORIGIN: 'https://horizon.vercel.app',
    });
    expect(allowed.allowed).toBe(true);
    expect(allowed.headers['Access-Control-Allow-Origin']).toBe('https://horizon.vercel.app');

    const req = createMockReq({
      method: 'POST',
      headers: { origin: 'https://evil.example', host: 'horizon.vercel.app' },
    });
    const mock = createMockRes();
    await handleProtectedPostEndpoint({
      route: '/api/chat',
      req,
      res: mock.res,
      schema: chatRequestSchema,
      env: { VERCEL_ENV: 'production', ALLOWED_ORIGIN: 'https://horizon.vercel.app' },
      execute: async () => ({ fallback: true }),
    });
    expect(mock.getStatus()).toBe(403);
  });

  it('caps message length, conversation turns, and total payload size via Zod + byte guard', async () => {
    const longMsg = 'a'.repeat(1850);
    const badGuide = guideRequestSchema.safeParse({
      conversation: [],
      latestUserText: longMsg,
      uncoveredTopics: [],
      currentTopic: 'values',
    });
    expect(badGuide.success).toBe(false);

    const tooManyTurns = chatRequestSchema.safeParse({
      candidateProfile: {
        id: 'aarav',
        displayName: 'Aarav',
        program: 'CS',
        year: '3rd',
        interests: [],
        goals: [],
        values: [],
        communicationStyle: '',
        copingStyle: '',
        conflictStyle: '',
        strengths: [],
        growthAreas: [],
        lifeStory: '',
        availabilityWindows: [],
      },
      conversationHistory: Array.from({ length: 35 }, () => ({ sender: 'user', text: 'hi' })),
      userMessage: 'hello',
    });
    expect(tooManyTurns.success).toBe(false);

    const req = createMockReq({ body: JSON.stringify({ data: 'x'.repeat(34_000) }) });
    const mock = createMockRes();
    await handleProtectedPostEndpoint({
      route: '/api/guide',
      req,
      res: mock.res,
      schema: guideRequestSchema,
      env: {},
      execute: async () => ({ fallback: true }),
    });
    expect(mock.getStatus()).toBe(413);
  });

  it('enforces per-IP rate limiting and global daily request cap', () => {
    const env = { HORIZON_RATE_LIMIT_PER_MIN: '2', HORIZON_DAILY_LLM_CAP: '5' };
    expect(checkRateAndDailyCap('1.2.3.4', env, 1000).allowed).toBe(true);
    expect(checkRateAndDailyCap('1.2.3.4', env, 1001).allowed).toBe(true);
    const blockedIp = checkRateAndDailyCap('1.2.3.4', env, 1002);
    expect(blockedIp.allowed).toBe(false);
    expect(blockedIp.reason).toBe('rate_limited');

    const capEnv = { HORIZON_RATE_LIMIT_PER_MIN: '25', HORIZON_DAILY_LLM_CAP: '3' };
    expect(checkRateAndDailyCap('9.9.9.1', capEnv, 2000).allowed).toBe(true);
    const dailyBlocked = checkRateAndDailyCap('9.9.9.2', capEnv, 2001);
    expect(dailyBlocked.allowed).toBe(false);
    expect(dailyBlocked.reason).toBe('daily_cap_reached');
  });

  it('logs structured non-PII metadata without personal user text or secret values', async () => {
    const infoSpy = vi.spyOn(console, 'info').mockImplementation(() => {});
    const secretUserLine = 'PRIVATE_CONFESSION_TEXT_NEVER_LOG_ME';
    const req = createMockReq({
      body: JSON.stringify({
        conversation: [],
        latestUserText: secretUserLine,
        uncoveredTopics: ['difficult_moment'],
        currentTopic: 'values',
      }),
    });
    const mock = createMockRes();
    await handleProtectedPostEndpoint({
      route: '/api/guide',
      req,
      res: mock.res,
      schema: guideRequestSchema,
      env: { GEMINI_API_KEY: 'SUPER_SECRET_KEY_VALUE' },
      execute: async () => ({ fallback: true, reason: 'no_api_key' }),
    });

    expect(mock.getStatus()).toBe(200);
    expect(infoSpy).toHaveBeenCalledTimes(1);
    const loggedString = String(infoSpy.mock.calls[0]?.[0] ?? '');
    expect(loggedString).not.toContain(secretUserLine);
    expect(loggedString).not.toContain('SUPER_SECRET_KEY_VALUE');
    expect(loggedString).toContain('/api/guide');
    infoSpy.mockRestore();
  });
});
