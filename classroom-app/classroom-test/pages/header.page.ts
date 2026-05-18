import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { ROUTES } from '../data/test-data';

export type ThemeIcon = 'sun' | 'moon' | 'monitor';

export class HeaderPage extends BasePage {
  get header(): Locator {
    return this.page.locator('header').first();
  }

  get themeToggleButton(): Locator {
    return this.page.getByRole('button', { name: /toggle theme/i });
  }

  get userAvatar(): Locator {
    return this.page.locator('[data-slot="avatar"]');
  }

  get userDropdownTrigger(): Locator {
    return this.page.locator('header button:has([data-slot="avatar"]), header button:has(.lucide-log-out)');
  }

  get logoutMenuItem(): Locator {
    return this.page.getByRole('menuitem', { name: /logout/i });
  }

  get sidebarToggle(): Locator {
    return this.page.locator('[data-slot="sidebar-trigger"]');
  }

  async goto(route?: string) {
    await super.goto(route ?? ROUTES.DASHBOARD);
  }

  async toggleTheme() {
    await this.themeToggleButton.click();
  }

  async openUserDropdown() {
    const trigger = this.page.locator('header').locator('button').filter({ has: this.page.locator('[data-slot="avatar"]') });
    await trigger.click();
  }

  async clickLogout() {
    await this.openUserDropdown();
    await this.logoutMenuItem.click();
  }

  async getCurrentThemeIcon(): Promise<ThemeIcon> {
    const sunIcon = this.page.locator('header .lucide-sun:not(.scale-0)');
    const moonIcon = this.page.locator('header .lucide-moon:not(.scale-0)');
    const monitorIcon = this.page.locator('header .lucide-monitor:not(.scale-0)');

    if (await sunIcon.isVisible()) return 'sun';
    if (await moonIcon.isVisible()) return 'moon';
    if (await monitorIcon.isVisible()) return 'monitor';
    return 'sun';
  }

  async isDarkMode(): Promise<boolean> {
    return this.page.evaluate(() => document.documentElement.classList.contains('dark'));
  }

  async clearThemeStorage() {
    await this.page.evaluate(() => localStorage.clear());
  }

  async verifyHeaderVisible() {
    await expect(this.header).toBeVisible();
  }

  async verifyHeaderOnAllPages() {
    const pages = [ROUTES.DASHBOARD, ROUTES.SUBJECTS_LIST, ROUTES.CLASSES_LIST];
    for (const route of pages) {
      await this.page.goto(route);
      await expect(this.header).toBeVisible();
    }
  }
}
