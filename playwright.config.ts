import { defineConfig } from '@playwright/test';

const FRONT_PORT = 5173;

export default defineConfig({
  testDir: './e2e',
  timeout: 120_000,
  retries: 0,
  use: {
    baseURL: `http://localhost:${FRONT_PORT}`,
    channel: 'chrome',
    headless: true,
  },
  webServer: [
    {
      command: 'node e2e/reset.js && uv run uvicorn app.main:app --port 8000 --app-dir backend',
      url: 'http://localhost:8000/api/products',
      reuseExistingServer: true,
      timeout: 90_000,
      env: { TAKE_OWNERSHIP_DB: 'e2e/e2e.db' },
    },
    {
      command: 'npm run dev --prefix frontend',
      url: `http://localhost:${FRONT_PORT}`,
      reuseExistingServer: true,
      timeout: 90_000,
    },
  ],
});
