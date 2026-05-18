import { Locator, Page } from '@playwright/test';
import { ROUTES } from '../data/test-data';

export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  get breadcrumb(): Locator {
    return this.page.locator('nav[aria-label="Breadcrumb"]');
  }

  get breadcrumbHome(): Locator {
    return this.breadcrumb.locator('a, button').first();
  }

  async goto(path: string = ROUTES.DASHBOARD) {
    await this.page.goto(path);
    await this.page.waitForLoadState('networkidle');
  }

  getPageTitle(): Locator {
    return this.page.locator('h1');
  }

  waitForPageLoad() {
    return this.page.waitForLoadState('networkidle');
  }

  getCurrentUrl(): string {
    return this.page.url();
  }

  async verifyBreadcrumbVisible() {
    const breadcrumb = this.breadcrumb;
    await breadcrumb.waitFor({ state: 'visible' });
  }

  async verifyUrlContains(path: string) {
    const regex = new RegExp(path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    await this.page.waitForURL(regex);
  }

  getDescription(): Locator {
    return this.page.locator('.intro-row > p').first();
  }
}
