import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { processGuideTurn } from './src/server/guideHandler';
import { processChatTurn } from './src/server/chatHandler';
import { handleProtectedPostEndpoint } from './src/server/httpGuard';
import { chatRequestSchema, guideRequestSchema } from './src/server/schemas';

function horizonApiDevPlugin(): Plugin {
  return {
    name: 'horizon-api-dev',
    configureServer(server) {
      // Load env server-side only (never forwarded to client bundle unless prefixed VITE_)
      const localEnv = loadEnv(server.config.mode, process.cwd(), '');
      server.middlewares.use('/api/guide', (req, res) => {
        void handleProtectedPostEndpoint({
          route: '/api/guide',
          req,
          res,
          schema: guideRequestSchema,
          env: { ...localEnv, ...process.env },
          execute: (body, env) => processGuideTurn(body, env),
        });
      });
      server.middlewares.use('/api/chat', (req, res) => {
        void handleProtectedPostEndpoint({
          route: '/api/chat',
          req,
          res,
          schema: chatRequestSchema,
          env: { ...localEnv, ...process.env },
          execute: (body, env) => processChatTurn(body, env),
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), horizonApiDevPlugin()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    target: 'esnext',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
            return 'react';
          }
          if (
            id.includes('node_modules/framer-motion') ||
            id.includes('node_modules/gsap') ||
            id.includes('node_modules/lenis')
          ) {
            return 'motion';
          }
          if (
            id.includes('node_modules/three') ||
            id.includes('node_modules/@react-three/') ||
            id.includes('node_modules/postprocessing') ||
            id.includes('node_modules/n8ao') ||
            id.includes('node_modules/maath')
          ) {
            return 'three';
          }
          return undefined;
        },
      },
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
});
