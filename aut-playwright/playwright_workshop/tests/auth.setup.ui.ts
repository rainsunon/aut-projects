import { test as setup } from '../fixtures/test-options';
import { expect } from '@playwright/test';
import { AUTH_FILE } from '../playwright.config';
import { userData } from '../datafactory/user.data';

setup('authenticate via UI', async ({ page, pages }) => {
  await page.goto('/login');
  await pages.loginPage.login(userData.email, userData.password);
  await expect(page.getByRole('link', { name: 'data_management_demo' })).toBeVisible();
  await page.context().storageState({ path: AUTH_FILE });
});