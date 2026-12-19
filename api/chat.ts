import { handleProtectedPostEndpoint, type ServerlessReq, type ServerlessRes } from '../src/server/httpGuard';
import { processChatTurn } from '../src/server/chatHandler';
import { chatRequestSchema } from '../src/server/schemas';

export default async function handler(req: ServerlessReq, res: ServerlessRes): Promise<void> {
  await handleProtectedPostEndpoint({
    route: '/api/chat',
    req,
    res,
    schema: chatRequestSchema,
    env: process.env,
    execute: (body, env) => processChatTurn(body, env),
  });
}
