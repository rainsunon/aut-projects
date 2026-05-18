import { defineConfig, devices } from '@playwright/test';
import type { TestOptions } from './fixtures/test-options';
import * as path from 'path';

export const AUTH_FILE = path.join(__dirname, 'auth.json');

export default defineConfig<TestOptions>({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',

  use: {
    baseURL: 'https://conduit.bondaracademy.com/',
    trace: 'on-first-retry',
  },

  globalSetup: require.resolve('./global_setup.ts'),

  projects: [
    {
      name: 'setup',
      testMatch: /auth\.setup\.ts$/,
    },
    {
      name: 'logged-in',
      grep: /@logged/,
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: AUTH_FILE,
      },
    },
    {
      name: 'not-logged-in',
      grepInvert: /@logged/,
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});