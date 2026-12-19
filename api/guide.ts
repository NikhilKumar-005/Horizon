import { handleProtectedPostEndpoint, type ServerlessReq, type ServerlessRes } from '../src/server/httpGuard';
import { processGuideTurn } from '../src/server/guideHandler';
import { guideRequestSchema } from '../src/server/schemas';

export default async function handler(req: ServerlessReq, res: ServerlessRes): Promise<void> {
  await handleProtectedPostEndpoint({
    route: '/api/guide',
    req,
    res,
    schema: guideRequestSchema,
    env: process.env,
    execute: (body, env) => processGuideTurn(body, env),
  });
}
