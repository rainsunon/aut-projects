import { Locator, Page, expect } from '@playwright/test';

export class DialogComponent {
  readonly page: Page;
  readonly dialog: Locator;

  constructor(page: Page) {
    this.page = page;
    this.dialog = page.locator('[role="dialog"], dialog, [data-testid*="dialog"], [aria-modal="true"]').first();
  }

  async waitForVisible(timeout = 5000) {
    await this.dialog.waitFor({ state: 'visible', timeout });
  }

  async waitForHidden(timeout = 5000) {
    await this.dialog.waitFor({ state: 'hidden', timeout });
  }

  async isVisible(timeout = 3000): Promise<boolean> {
    try {
      await this.dialog.waitFor({ state: 'visible', timeout });
      return true;
    } catch {
      return false;
    }
  }

  async isHidden(timeout = 3000): Promise<boolean> {
    try {
      await this.dialog.waitFor({ state: 'hidden', timeout });
      return true;
    } catch {
      return false;
    }
  }

  get title(): Locator {
    return this.dialog.locator('h1, h2, h3, [role="heading"], [data-testid*="dialog-title"], [aria-label*="title"]').first();
  }

  get content(): Locator {
    return this.dialog.locator('[data-testid*="dialog-content"], .dialog-content, .modal-content');
  }

  get description(): Locator {
    return this.dialog.locator('p, [data-testid*="dialog-description"], .dialog-description').first();
  }

  get confirmButton(): Locator {
    return this.dialog.getByRole('button', { name: /(confirm|ok|save|submit|yes|join|continue)/i }).first();
  }

  get cancelButton(): Locator {
    return this.dialog.getByRole('button', { name: /(cancel|close|no|dismiss)/i }).first();
  }

  get closeButton(): Locator {
    return this.dialog.locator('[aria-label="close"], [aria-label="Close"], button[aria-label*="close"], [data-testid*="close"], [data-testid*="dialog-close"]').or(
      this.dialog.locator('button').filter({ has: this.page.locator('svg[data-icon="x"], svg[aria-label="close"], svg:has(path[d*="M6"]') })
    ).first();
  }

  async getDialogTitle(): Promise<string> {
    await this.title.waitFor({ state: 'visible' });
    return await this.title.textContent() || '';
  }

  async getDialogDescription(): Promise<string> {
    return await this.description.textContent() || '';
  }

  async confirm() {
    await this.confirmButton.click();
  }

  async cancel() {
    await this.cancelButton.click();
  }

  async close() {
    await this.closeButton.click();
  }

  async clickButtonByName(name: string | RegExp) {
    const button = this.dialog.getByRole('button', { name });
    await button.click();
  }

  async fillInputByLabel(label: string | RegExp, value: string) {
    const input = this.dialog.getByLabel(label).or(this.dialog.locator(`[data-testid*="${label}"]`));
    await input.fill(value);
  }

  async fillInputByPlaceholder(placeholder: string | RegExp, value: string) {
    const input = this.dialog.getByPlaceholder(placeholder);
    await input.fill(value);
  }

  async selectOptionByLabel(triggerLabel: string | RegExp, optionName: string | RegExp) {
    const trigger = this.dialog.getByLabel(triggerLabel).or(this.dialog.locator(`[data-testid*="${triggerLabel}"]`));
    await trigger.click();
    const option = this.page.getByRole('option', { name: optionName });
    await option.click();
  }

  async verifyDialogTitle(expectedTitle: string | RegExp) {
    await expect(this.title).toContainText(expectedTitle);
  }

  async verifyDialogDescription(expectedDescription: string | RegExp) {
    await expect(this.description).toContainText(expectedDescription);
  }

  async verifyButtonVisible(buttonName: string | RegExp) {
    const button = this.dialog.getByRole('button', { name: buttonName });
    await expect(button).toBeVisible();
  }

  async verifyButtonHidden(buttonName: string | RegExp) {
    const button = this.dialog.getByRole('button', { name: buttonName });
    await expect(button).not.toBeVisible();
  }

  async verifyContainsText(text: string | RegExp) {
    await expect(this.dialog).toContainText(text);
  }

  async verifyNotContainsText(text: string | RegExp) {
    await expect(this.dialog).not.toContainText(text);
  }
}