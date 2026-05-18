import { Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { ROUTES } from '../data/test-data';

export class SidebarPage extends BasePage {
  get sidebar(): Locator {
    return this.page.locator('[data-slot="sidebar"]');
  }

  get sidebarToggle(): Locator {
    return this.page.locator('[data-slot="sidebar-trigger"]');
  }

  get homeLink(): Locator {
    return this.page.getByRole('link', { name: /home/i });
  }

  get subjectsLink(): Locator {
    return this.page.getByRole('link', { name: /subjects/i });
  }

  get classesLink(): Locator {
    return this.page.getByRole('link', { name: /classes/i });
  }

  get sidebarHeader(): Locator {
    return this.page.locator('[data-slot="sidebar-header"]');
  }

  get sidebarContent(): Locator {
    return this.page.locator('[data-slot="sidebar-content"]');
  }

  async clickHome() {
    await this.homeLink.click();
    await this.page.waitForLoadState('networkidle');
  }

  async clickSubjects() {
    await this.subjectsLink.click();
    await this.page.waitForLoadState('networkidle');
  }

  async clickClasses() {
    await this.classesLink.click();
    await this.page.waitForLoadState('networkidle');
  }

  async toggleSidebar() {
    await this.sidebarToggle.click();
  }

  async isSidebarVisible(): Promise<boolean> {
    return this.sidebar.isVisible();
  }

  async getActiveMenuItem(): Promise<Locator> {
    return this.page.locator('[data-slot="sidebar"] button.bg-sidebar-primary, [data-slot="sidebar"] a.bg-sidebar-primary');
  }

  async verifyNavigationItems() {
    await expect(this.homeLink).toBeVisible();
    await expect(this.subjectsLink).toBeVisible();
    await expect(this.classesLink).toBeVisible();
  }

  async verifyAllLinksVisible() {
    await this.verifyNavigationItems();
  }

  async getNavLinkCount(): Promise<number> {
    return this.sidebarContent.locator('a').count();
  }
}
