import { test as base, expect as pwExpect, Page } from '@playwright/test';
import { ApiMockHelper } from '../helpers/api-mock.helper';
import { DashboardPage } from '../pages/dashboard.page';
import { SubjectsListPage } from '../pages/subjects-list.page';
import { ClassesListPage } from '../pages/classes-list.page';
import { ClassesCreatePage } from '../pages/classes-create.page';
import { ClassesShowPage } from '../pages/classes-show.page';
import { SidebarPage } from '../pages/sidebar.page';
import { HeaderPage } from '../pages/header.page';
import { DataTableComponent, SearchFieldComponent, PaginationComponent, SelectComponent } from '../pages/components';

type ClassroomFixtures = {
  apiMock: ApiMockHelper;
  dashboardPage: DashboardPage;
  subjectsListPage: SubjectsListPage;
  classesListPage: ClassesListPage;
  classesCreatePage: ClassesCreatePage;
  classesShowPage: ClassesShowPage;
  sidebarPage: SidebarPage;
  headerPage: HeaderPage;
};

type ScenarioFixtures = {
  subjectsListReady: SubjectsListPage;
  classesListReady: ClassesListPage;
  classCreateReady: ClassesCreatePage;
  classShowReady: ClassesShowPage;
  dashboardReady: DashboardPage;
};

type ComponentFixtures = {
  dataTable: DataTableComponent;
  pagination: PaginationComponent;
};

type AllFixtures = ClassroomFixtures & ScenarioFixtures & ComponentFixtures;

export const test = base.extend<AllFixtures>({
  apiMock: async ({ page }, use) => {
    const apiMock = new ApiMockHelper(page);
    await use(apiMock);
  },

  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },

  subjectsListPage: async ({ page }, use) => {
    await use(new SubjectsListPage(page));
  },

  classesListPage: async ({ page }, use) => {
    await use(new ClassesListPage(page));
  },

  classesCreatePage: async ({ page }, use) => {
    await use(new ClassesCreatePage(page));
  },

  classesShowPage: async ({ page }, use) => {
    await use(new ClassesShowPage(page));
  },

  sidebarPage: async ({ page }, use) => {
    await use(new SidebarPage(page));
  },

  headerPage: async ({ page }, use) => {
    await use(new HeaderPage(page));
  },

  subjectsListReady: async ({ subjectsListPage, apiMock }, use) => {
    await apiMock.setupFullAppMocks();
    await subjectsListPage.goto();
    await use(subjectsListPage);
  },

  classesListReady: async ({ classesListPage, apiMock }, use) => {
    await apiMock.setupFullAppMocks();
    await classesListPage.goto();
    await use(classesListPage);
  },

  classCreateReady: async ({ classesCreatePage, apiMock }, use) => {
    await apiMock.setupClassCreateMocks();
    await classesCreatePage.goto();
    await use(classesCreatePage);
  },

  classShowReady: async ({ classesShowPage, apiMock }, use) => {
    await apiMock.setupFullAppMocks();
    await apiMock.setupClassShowMocks(1);
    await classesShowPage.goto(1);
    await use(classesShowPage);
  },

  dashboardReady: async ({ dashboardPage, apiMock }, use) => {
    await apiMock.setupFullAppMocks();
    await dashboardPage.goto();
    await use(dashboardPage);
  },

  dataTable: async ({ page }, use) => {
    await use(new DataTableComponent(page));
  },

  pagination: async ({ page }, use) => {
    await use(new PaginationComponent(page));
  },
});

export { expect } from '@playwright/test';
