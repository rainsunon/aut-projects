import { Page, Locator, expect } from '@playwright/test';

export class CommonHelper {
  static async waitForAppReady(page: Page) {
    await page.waitForLoadState('networkidle');
  }

  static async verifyPageTitle(page: Page, title: string) {
    await expect(page.getByRole('heading', { name: title, exact: false })).toBeVisible();
  }

  static async verifyUrl(page: Page, path: string) {
    await expect(page).toHaveURL(new RegExp(path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }

  static async verifyElementContainsText(locator: Locator, text: string) {
    await expect(locator).toContainText(text);
  }

  static async clickAndWait(page: Page, locator: Locator, waitForNavigation = true) {
    if (waitForNavigation) {
      await Promise.all([page.waitForURL('**'), locator.click()]);
    } else {
      await locator.click();
    }
  }

  static async fillInput(locator: Locator, value: string) {
    await locator.clear();
    await locator.fill(value);
  }

  static async selectOption(trigger: Locator, value: string) {
    await trigger.click();
    const option = trigger.page().getByRole('option', { name: value });
    await option.click();
  }

  static async verifyTableRowCount(table: Locator, expectedCount: number) {
    const rows = table.locator('tbody tr:not([aria-hidden])');
    await expect(rows).toHaveCount(expectedCount);
  }

  static async verifyToastMessage(page: Page, message: string) {
    const toast = page.locator('[data-sonner-toast]').filter({ hasText: message });
    await expect(toast).toBeVisible({ timeout: 5000 });
  }

  static generateRandomString(length = 8): string {
    return Math.random().toString(36).substring(2, 2 + length);
  }

  static generateClassName(): string {
    return `Test Class ${this.generateRandomString(6)}`;
  }

  static generateDescription(): string {
    return `Automated test description ${this.generateRandomString(10)}`;
  }
}
