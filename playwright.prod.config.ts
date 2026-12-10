import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/pwa-offline.spec.ts',
  fullyParallel: false,
  reporter: 'list',
  timeout: 30000,
  webServer: {
    command: 'node scripts/serve-export.mjs',
    port: 4173,
    reuseExistingServer: false,
    timeout: 15000,
  },
  use: {
    baseURL: 'http://127.0.0.1:4173',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
