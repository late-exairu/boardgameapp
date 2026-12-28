/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiProxyTarget = env.API_PROXY_TARGET || 'http://localhost:8080';

  return {
    plugins: [react()],
    server: {
      port: 5173,
      watch: {
        usePolling: env.WATCH_USE_POLLING === 'true',
        interval: 500,
      },
      // Backend has CORS disabled: in dev the browser calls /api/* and Vite forwards it without the prefix.
      proxy: {
        '/api': {
          target: apiProxyTarget,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
          // The backend's default refresh cookie path is /auth, but the browser calls /api/auth/*.
          // Without this the refreshToken cookie is never sent back. No-op if the backend already
          // uses REFRESH_COOKIE_PATH=/api/auth (as in compose.prod.yaml).
          cookiePathRewrite: { '/auth': '/api/auth' },
        },
      },
    },
    test: {
      environment: 'node',
      include: ['src/**/*.test.{ts,tsx}'],
    },
  };
});
