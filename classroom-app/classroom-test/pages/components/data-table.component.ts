import { Locator, Page, expect } from '@playwright/test';

export class DataTableComponent {
  readonly table: Locator;
  readonly headers: Locator;
  readonly body: Locator;
  readonly rows: Locator;
  readonly emptyState: Locator;
  readonly emptyStateMessage: Locator;
  readonly loadingSpinner: Locator;

  constructor(
    readonly page: Page,
    tableRoot?: Locator,
  ) {
    const root = tableRoot ?? page;
    this.table = root.locator('table');
    this.headers = root.locator('thead th');
    this.body = root.locator('tbody');
    this.rows = root.locator('tbody tr:not([aria-hidden])');
    this.emptyState = root.getByText('No data to display');
    this.emptyStateMessage = root.getByText('This table is empty for the time being');
    this.loadingSpinner = root.locator('.animate-spin');
  }

  async getRowCount(): Promise<number> {
    return this.rows.count();
  }

  getRowByText(text: string): Locator {
    return this.body.locator('tr').filter({ hasText: text });
  }

  getCell(row: Locator, columnIndex: number): Locator {
    return row.locator('td').nth(columnIndex);
  }

  getBadgeInRow(row: Locator, index = 0): Locator {
    return row.locator('[data-slot="badge"]').nth(index);
  }

  getImageInRow(row: Locator, index = 0): Locator {
    return row.locator('img').nth(index);
  }

  async verifyColumns(expectedColumns: string[]) {
    for (const col of expectedColumns) {
      await expect(this.page.locator('thead').getByText(col)).toBeVisible();
    }
  }

  async verifyRowCount(expected: number) {
    await expect(this.rows).toHaveCount(expected);
  }

  async verifyEmptyState() {
    await expect(this.emptyState).toBeVisible();
  }

  async verifyNotEmpty() {
    const count = await this.getRowCount();
    expect(count).toBeGreaterThan(0);
  }

  async verifyLoadingVisible() {
    await expect(this.loadingSpinner).toBeVisible();
  }

  async verifyTableVisible() {
    await expect(this.table).toBeVisible();
  }
}
