import { defineConfig, loadEnv, type Plugin, type ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { processGuideTurn, type GuideApiRequest } from './src/server/guideHandler';
import { processChatTurn, type ChatApiRequest } from './src/server/chatHandler';

function registerJsonPostRoute<TReq>(
  server: ViteDevServer,
  path: string,
  localEnv: Record<string, string>,
  handler: (body: TReq, env: Record<string, string | undefined>) => Promise<unknown>
) {
  server.middlewares.use(path, (req, res, next) => {
    if (req.method !== 'POST') {
      if (req.method === 'GET') {
        res.statusCode = 405;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ fallback: true, reason: 'method_not_allowed' }));
        return;
      }
      next();
      return;
    }

    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer | string) => {
      chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
    });
    req.on('end', async () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8').trim();
        const body = (raw ? JSON.parse(raw) : {}) as TReq;
        const mergedEnv = { ...localEnv, ...process.env };
        const payload = await handler(body, mergedEnv);
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(payload));
      } catch {
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ fallback: true, reason: 'invalid_request' }));
      }
    });
  });
}

function horizonApiDevPlugin(): Plugin {
  return {
    name: 'horizon-api-dev',
    configureServer(server) {
      // Load env server-side only (never forwarded to client bundle unless prefixed VITE_)
      const localEnv = loadEnv(server.config.mode, process.cwd(), '');
      registerJsonPostRoute<GuideApiRequest>(server, '/api/guide', localEnv, processGuideTurn);
      registerJsonPostRoute<ChatApiRequest>(server, '/api/chat', localEnv, processChatTurn);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), horizonApiDevPlugin()],
  build: {
    target: 'esnext',
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
          motion: ['framer-motion', 'gsap', 'lenis'],
          three: ['three', '@react-three/fiber', '@react-three/drei', '@react-three/postprocessing', 'postprocessing'],
        },
      },
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
});
