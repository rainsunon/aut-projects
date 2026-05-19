import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['html', { open: 'never' }], ['list']],
  globalSetup: require.resolve('./global-setup'),
  testDir: './tests',
  testMatch: '/*.spec.ts',
  testIgnore: '/*.unit.ts',
  use: {
    baseURL: 'http://localhost:5173',
    storageState: 'auth.json',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    viewport: { width: 1920, height: 1080 },
    actionTimeout: 10000,
    navigationTimeout: 15000,
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: 'auth.json' },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'], storageState: 'auth.json' },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'], storageState: 'auth.json' },
    },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 5'], storageState: 'auth.json' },
    },
    {
      name: 'mobile-safari',
      use: { ...devices['iPhone 12'], storageState: 'auth.json' },
    },
  ],

  webServer: {
    command: 'cd ../classroom-frontend && npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 30000,
  },
});
