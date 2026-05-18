import { Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { ROUTES } from '../data/test-data';
import { DataTableComponent, SearchFieldComponent, PaginationComponent, SelectComponent } from './components';

export class ClassesListPage extends BasePage {
  get pageTitle(): Locator {
    return this.page.getByRole('heading', { name: 'Classes' });
  }

  get createButton(): Locator {
    return this.page.getByRole('link', { name: /create/i });
  }

  readonly search: SearchFieldComponent;
  readonly dataTable: DataTableComponent;
  readonly pagination: PaginationComponent;
  readonly subjectFilter: SelectComponent;
  readonly teacherFilter: SelectComponent;

  constructor(page: import('@playwright/test').Page) {
    super(page);
    this.search = new SearchFieldComponent(this.page);
    this.dataTable = new DataTableComponent(this.page);
    this.pagination = new PaginationComponent(this.page);
    this.subjectFilter = SelectComponent.fromIndex(this.page, 0);
    this.teacherFilter = SelectComponent.fromIndex(this.page, 1);
  }

  async goto() {
    await super.goto(ROUTES.CLASSES_LIST);
  }

  async searchForClass(query: string) {
    await this.search.search(query);
  }

  async clearSearch() {
    await this.search.clear();
  }

  async selectSubject(subject: string) {
    await this.subjectFilter.selectOption(subject);
  }

  async selectTeacher(teacher: string) {
    await this.teacherFilter.selectOption(teacher);
  }

  async clickCreate() {
    await this.createButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  async clickViewButton(classId: number) {
    const viewButton = this.page.getByRole('link', { name: 'View' }).first();
    await viewButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  getClassRowByName(name: string): Locator {
    return this.dataTable.getRowByText(name);
  }

  async verifyColumns(expectedColumns: string[]) {
    await this.dataTable.verifyColumns(expectedColumns);
  }

  async getTableRowCount(): Promise<number> {
    return this.dataTable.getRowCount();
  }

  getStatusBadgeForRow(row: Locator): Locator {
    return this.dataTable.getBadgeInRow(row, 0);
  }

  getBannerImageForRow(row: Locator): Locator {
    return this.dataTable.getImageInRow(row, 0);
  }
}
