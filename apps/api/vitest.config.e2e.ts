import { fileURLToPath } from 'node:url';
import { config } from 'dotenv';
import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';

config({ path: fileURLToPath(new URL('.env', import.meta.url)), quiet: true });

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    fileParallelism: false,
    env: {
      JWT_SECRET: 'test-only-secret-for-api-end-to-end-tests',
      DATABASE_URL:
        process.env.TEST_DATABASE_URL ??
        'postgresql://code_connect:code_connect_local@localhost:5432/code_connect_test',
    },
  },
});
