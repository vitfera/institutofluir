import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests/browser', fullyParallel: false, workers: 1,
  timeout: 20_000, reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:4322', channel: process.env.PLAYWRIGHT_CHANNEL ?? 'chrome', headless: true, trace: 'retain-on-failure' },
  webServer: { command: 'npm run preview -- --port 4322 --ignore-lock', url: 'http://127.0.0.1:4322', reuseExistingServer: false, timeout: 30_000 },
});
