import { chromium, type FullConfig } from '@playwright/test';

const AUTH_FILE = 'auth.json';

async function globalSetup(config: FullConfig) {
  const { baseURL } = config.projects[0].use;
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    await authenticateViaApi(context, baseURL as string);
  } catch {
    await authenticateViaUI(page, baseURL as string);
  }

  await browser.close();
}

async function authenticateViaApi(
  context: import('@playwright/test').BrowserContext,
  baseURL: string,
) {
  const response = await context.request.post(`${baseURL}/api/auth/login`, {
    data: {
      email: process.env.TEST_USER_EMAIL ?? 'admin@university.edu',
      password: process.env.TEST_USER_PASSWORD ?? 'password123',
    },
  });

  if (!response.ok()) {
    throw new Error(`API login failed: ${response.status()} ${await response.text()}`);
  }

  await context.storageState({ path: AUTH_FILE });
}

async function authenticateViaUI(
  page: import('@playwright/test').Page,
  baseURL: string,
) {
  await page.goto(`${baseURL}/login`);
  await page.waitForLoadState('networkidle');

  await page.getByLabel(/email/i).fill(process.env.TEST_USER_EMAIL ?? 'admin@university.edu');
  await page.getByLabel(/password/i).fill(process.env.TEST_USER_PASSWORD ?? 'password123');
  await page.getByRole('button', { name: /log in|sign in/i }).click();

  await page.waitForURL((url) => url.pathname !== '/login', { timeout: 15000 });

  const cookies = await page.context().cookies();
  if (cookies.length === 0) {
    throw new Error('No cookies found after login — authentication may have failed');
  }

  await page.context().storageState({ path: AUTH_FILE });
}

export default globalSetup;
