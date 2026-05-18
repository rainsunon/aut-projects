import { Locator } from '@playwright/test';
import { BasePage } from './base.page';
import { ROUTES } from '../data/test-data';

export class DashboardPage extends BasePage {
  get dashboardText(): Locator {
    return this.page.locator('text=Dashboard');
  }

  async goto() {
    await super.goto(ROUTES.DASHBOARD);
  }

  async isDashboardVisible(): Promise<boolean> {
    return this.dashboardText.isVisible();
  }

  async verifyLayoutVisible() {
    await this.page.locator('header').first().waitFor({ state: 'visible' });
    await this.page.locator('[data-slot="sidebar"]').waitFor({ state: 'visible' });
  }
}
