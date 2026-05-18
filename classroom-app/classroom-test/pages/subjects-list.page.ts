import { Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { ROUTES } from '../data/test-data';
import { DataTableComponent, SearchFieldComponent, PaginationComponent, SelectComponent } from './components';

export class SubjectsListPage extends BasePage {
  get pageTitle(): Locator {
    return this.page.getByRole('heading', { name: 'Subjects' });
  }

  get createButton(): Locator {
    return this.page.getByRole('link', { name: /create/i });
  }

  get breadcrumbHome(): Locator {
    return this.breadcrumb.locator('a, button').first();
  }

  readonly search: SearchFieldComponent;
  readonly dataTable: DataTableComponent;
  readonly pagination: PaginationComponent;
  readonly departmentSelect: SelectComponent;

  constructor(page: Locator | any) {
    super(page as import('@playwright/test').Page);
    this.search = new SearchFieldComponent(this.page);
    this.dataTable = new DataTableComponent(this.page);
    this.pagination = new PaginationComponent(this.page);
    this.departmentSelect = SelectComponent.fromIndex(this.page, 0);
  }

  async goto() {
    await super.goto(ROUTES.SUBJECTS_LIST);
  }

  async clickCreate() {
    await this.createButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  async searchForSubject(query: string) {
    await this.search.search(query);
  }

  async clearSearch() {
    await this.search.clear();
  }

  async selectDepartment(department: string) {
    await this.departmentSelect.selectOption(department);
  }

  async selectAllDepartments() {
    await this.selectDepartment('All Departments');
  }

  getSubjectRowByName(name: string): Locator {
    return this.dataTable.getRowByText(name);
  }

  getSubjectCodeByRow(row: Locator): Locator {
    return this.dataTable.getCell(row, 0);
  }

  getSubjectDepartmentByRow(row: Locator): Locator {
    return this.dataTable.getCell(row, 2);
  }

  getSubjectDescriptionByRow(row: Locator): Locator {
    return this.dataTable.getCell(row, 3);
  }

  async verifyColumns(expectedColumns: string[]) {
    await this.dataTable.verifyColumns(expectedColumns);
  }

  async getTableRowCount(): Promise<number> {
    return this.dataTable.getRowCount();
  }

  getPrevPageButton(): Locator {
    return this.pagination.prevPageBtn;
  }

  getNextPageButton(): Locator {
    return this.pagination.nextPageBtn;
  }
}
