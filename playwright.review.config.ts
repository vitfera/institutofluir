import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests/review-browser', workers: 1, timeout: 60_000, reporter: 'list',
  use: {baseURL:'http://127.0.0.1:4323',channel:process.env.PLAYWRIGHT_CHANNEL ?? 'chrome',headless:true,trace:'retain-on-failure'},
  webServer: {command:'npm run dev -- --port 4323 --ignore-lock',url:'http://127.0.0.1:4323',reuseExistingServer:false,timeout:30_000},
});
