import { test as base } from './index';
import { AUTH, ROUTES } from '../data/test-data';
import { DashboardPage } from '../pages/dashboard.page';

type AuthFixtures = {
  authenticated: void;
  authenticatedDashboard: DashboardPage;
};

export const authenticatedTest = base.extend<AuthFixtures>({
  authenticated: [
    async ({ page }, use) => {
      await page.goto(AUTH.LOGIN_PAGE);
      await page.fill('input[type="email"]', AUTH.EMAIL);
      await page.fill('input[type="password"]', AUTH.PASSWORD);
      await page.click('button[type="submit"]');
      await page.waitForURL(ROUTES.DASHBOARD);
      await use();
    },
    { auto: true },
  ],

  authenticatedDashboard: [
    async ({ dashboardPage, page }, use) => {
      await page.goto(AUTH.LOGIN_PAGE);
      await page.fill('input[type="email"]', AUTH.EMAIL);
      await page.fill('input[type="password"]', AUTH.PASSWORD);
      await page.click('button[type="submit"]');
      await page.waitForURL(ROUTES.DASHBOARD);
      await use(dashboardPage);
    },
    { auto: false },
  ],
});

export { expect } from '@playwright/test';