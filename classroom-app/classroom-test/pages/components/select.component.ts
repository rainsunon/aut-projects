import { Locator, Page } from '@playwright/test';

export class SelectComponent {
  constructor(
    readonly page: Page,
    readonly trigger: Locator,
  ) {}

  async selectOption(optionName: string) {
    await this.trigger.click();
    await this.page.getByRole('option', { name: optionName }).click();
    await this.page.waitForLoadState('networkidle');
  }

  async openDropdown() {
    await this.trigger.click();
  }

  getOption(name: string): Locator {
    return this.page.getByRole('option', { name });
  }

  async verifyVisible() {
    await this.trigger.isVisible();
  }

  static fromIndex(page: Page, index: number, container?: Locator): SelectComponent {
    const root = container ?? page;
    const trigger = root.locator('[data-slot="select-trigger"]').nth(index);
    return new SelectComponent(page, trigger);
  }

  static fromLabel(page: Page, label: string): SelectComponent {
    const trigger = page.locator('[data-slot="select-trigger"]').filter({ hasText: new RegExp(label, 'i') }).first();
    return new SelectComponent(page, trigger);
  }
}
