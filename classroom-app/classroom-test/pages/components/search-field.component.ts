import { Locator, Page } from '@playwright/test';

export class SearchFieldComponent {
  readonly input: Locator;
  readonly icon: Locator;
  readonly container: Locator;

  constructor(
    readonly page: Page,
    container?: Locator,
  ) {
    const root = container ?? page;
    this.container = root.locator('.search-field');
    this.input = this.container.locator('input[type="text"]');
    this.icon = this.container.locator('.search-icon');
  }

  async search(query: string) {
    await this.input.fill(query);
    await this.page.waitForLoadState('networkidle');
  }

  async clear() {
    await this.input.clear();
    await this.page.waitForLoadState('networkidle');
  }

  async getValue(): Promise<string> {
    return this.input.inputValue();
  }

  async verifyPlaceholder(expected: string) {
    await expect(this.input).toHaveAttribute('placeholder', expected);
  }

  async verifyVisible() {
    await expect(this.input).toBeVisible();
  }

  async verifyValue(expected: string) {
    await expect(this.input).toHaveValue(expected);
  }
}

import { expect } from '@playwright/test';
