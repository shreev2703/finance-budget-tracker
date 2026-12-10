// End-to-end tests (TE7): the real website and the real API, clicked through in a browser.
// npm run test:e2e         run them
// npm run demo:video       the same run, slowed down with captions, saving a video
import { defineConfig } from '@playwright/test';

const API_PORT = 3101;
const WEB_PORT = 5183;
const video = Boolean(process.env.E2E_VIDEO);

export default defineConfig({
  testDir: 'e2e',
  // The demo video is its own spec, so the tests stay fast.
  testMatch: video ? 'demo-video.spec.js' : 'happy-path.spec.js',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  outputDir: 'e2e/results',
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    // Locally use the installed Chrome; CI installs Playwright's Chromium.
    channel: process.env.CI ? undefined : 'chrome',
    viewport: { width: 1280, height: 800 },
    trace: 'retain-on-failure',
    video: video ? { mode: 'on', size: { width: 1280, height: 800 } } : 'off',
    launchOptions: { slowMo: video ? 500 : 0 },
  },
  webServer: [
    {
      command: 'node e2e/server.mjs',
      url: `http://localhost:${API_PORT}/api/health`,
      env: { E2E_API_PORT: String(API_PORT) },
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
    {
      command: `npm run dev -w frontend -- --port ${WEB_PORT} --strictPort`,
      url: `http://localhost:${WEB_PORT}`,
      env: { API_PORT: String(API_PORT) },
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
  ],
});
