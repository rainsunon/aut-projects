import { Locator, Page, expect } from '@playwright/test';

export class PaginationComponent {
  readonly pageInfo: Locator;
  readonly rowCount: Locator;
  readonly rowsPerPageSelect: Locator;
  readonly firstPageBtn: Locator;
  readonly prevPageBtn: Locator;
  readonly nextPageBtn: Locator;
  readonly lastPageBtn: Locator;

  constructor(
    readonly page: Page,
    container?: Locator,
  ) {
    const root = container ?? page;
    this.pageInfo = root.getByText(/Page \d+ of \d+/);
    this.rowCount = root.getByText(/\d+ row\(s\)/);
    this.rowsPerPageSelect = root.getByRole('combobox');
    this.firstPageBtn = root.getByRole('button', { name: 'Go to first page' });
    this.prevPageBtn = root.getByRole('button', { name: 'Go to previous page' });
    this.nextPageBtn = root.getByRole('button', { name: 'Go to next page' });
    this.lastPageBtn = root.getByRole('button', { name: 'Go to last page' });
  }

  async goToNextPage() {
    await this.nextPageBtn.click();
    await this.page.waitForLoadState('networkidle');
  }

  async goToPrevPage() {
    await this.prevPageBtn.click();
    await this.page.waitForLoadState('networkidle');
  }

  async goToFirstPage() {
    await this.firstPageBtn.click();
    await this.page.waitForLoadState('networkidle');
  }

  async goToLastPage() {
    await this.lastPageBtn.click();
    await this.page.waitForLoadState('networkidle');
  }

  async setPageSize(size: number) {
    await this.rowsPerPageSelect.click();
    await this.page.getByRole('option', { name: String(size) }).click();
    await this.page.waitForLoadState('networkidle');
  }

  async verifyPageInfo(page: number, totalPages: number) {
    await expect(this.pageInfo).toContainText(`Page ${page} of ${totalPages}`);
  }

  async verifyRowCount(count: number) {
    await expect(this.rowCount).toContainText(`${count} row(s)`);
  }

  async verifyPrevDisabled() {
    await expect(this.prevPageBtn).toBeDisabled();
  }

  async verifyNextDisabled() {
    await expect(this.nextPageBtn).toBeDisabled();
  }

  async verifyNextEnabled() {
    await expect(this.nextPageBtn).toBeEnabled();
  }

  async verifyVisible() {
    await expect(this.pageInfo).toBeVisible();
  }
}
