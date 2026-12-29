import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => {
  const { API_PROXY_TARGET = 'http://localhost:3333' } = loadEnv(mode, process.cwd(), '');
  const proxy = { '/api': API_PROXY_TARGET };

  return {
    plugins: [react(), tailwindcss()],
    resolve: { tsconfigPaths: true },
    server: { port: 5173, strictPort: true, proxy },
    preview: { port: 5173, strictPort: true, proxy },
    test: {
      environment: 'jsdom',
      setupFiles: ['tests/support/setup.ts'],
      projects: [
        { extends: true, test: { name: 'unit', include: ['src/**/*.test.{ts,tsx}'] } },
        {
          extends: true,
          test: {
            name: 'integration',
            include: ['tests/integration/**/*.test.tsx'],
            setupFiles: ['tests/support/server.ts'],
          },
        },
      ],
    },
  };
});
