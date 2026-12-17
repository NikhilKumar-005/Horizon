import type { IncomingMessage, ServerResponse } from 'node:http';
import { processChatTurn, type ChatApiRequest } from '../src/server/chatHandler';

interface ServerlessReq extends IncomingMessage {
  body?: unknown;
}

interface ServerlessRes extends ServerResponse {
  status?: (code: number) => ServerlessRes;
  json?: (payload: unknown) => void;
}

function sendJson(res: ServerlessRes, statusCode: number, payload: unknown): void {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    res.status(statusCode).json(payload);
    return;
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req: ServerlessReq): Promise<unknown> {
  if (req.body !== undefined) {
    return typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : (chunk as Buffer));
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? JSON.parse(raw) : {};
}

export default async function handler(req: ServerlessReq, res: ServerlessRes): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { fallback: true, reason: 'method_not_allowed' });
    return;
  }

  let parsedBody: ChatApiRequest;
  try {
    parsedBody = (await readJsonBody(req)) as ChatApiRequest;
  } catch {
    sendJson(res, 400, { fallback: true, reason: 'invalid_request' });
    return;
  }

  const result = await processChatTurn(parsedBody, process.env);
  sendJson(res, 200, result);
}
