import { test, expect } from '../fixtures';
import { ROUTES } from '../data/test-data';

test.describe('Cross-Page Navigation', () => {
  test.beforeEach(async ({ apiMock }) => {
    await apiMock.setupFullAppMocks();
  });

  test('should navigate from Dashboard to Subjects list', async ({ sidebarPage }) => {
    await test.step('Navigate to Dashboard', async () => {
      await sidebarPage.goto(ROUTES.DASHBOARD);
    });

    await test.step('Click Subjects and verify navigation', async () => {
      await sidebarPage.clickSubjects();
      await expect(sidebarPage.page).toHaveURL(/\/subjects/);
      await expect(sidebarPage.page.getByRole('heading', { name: 'Subjects' })).toBeVisible();
    });
  });

  test('should navigate from Dashboard to Classes list', async ({ sidebarPage }) => {
    await test.step('Navigate to Dashboard', async () => {
      await sidebarPage.goto(ROUTES.DASHBOARD);
    });

    await test.step('Click Classes and verify navigation', async () => {
      await sidebarPage.clickClasses();
      await expect(sidebarPage.page).toHaveURL(/\/classes/);
      await expect(sidebarPage.page.getByRole('heading', { name: 'Classes' })).toBeVisible();
    });
  });

  test('should navigate from Subjects to Classes list', async ({ sidebarPage }) => {
    await test.step('Navigate to Subjects', async () => {
      await sidebarPage.goto(ROUTES.SUBJECTS_LIST);
    });

    await test.step('Click Classes and verify navigation', async () => {
      await sidebarPage.clickClasses();
      await expect(sidebarPage.page).toHaveURL(/\/classes/);
    });
  });

  test('should navigate from Classes to Subjects list', async ({ sidebarPage }) => {
    await test.step('Navigate to Classes', async () => {
      await sidebarPage.goto(ROUTES.CLASSES_LIST);
    });

    await test.step('Click Subjects and verify navigation', async () => {
      await sidebarPage.clickSubjects();
      await expect(sidebarPage.page).toHaveURL(/\/subjects/);
    });
  });

  test('should navigate to Classes Create from Classes list', async ({ page, classesListPage }) => {
    await test.step('Navigate to Classes list', async () => {
      await classesListPage.goto();
    });

    await test.step('Click Create and verify navigation', async () => {
      await classesListPage.clickCreate();
      await expect(page).toHaveURL(/\/classes\/create/);
      await expect(page.getByRole('heading', { name: 'Create a Class' })).toBeVisible();
    });
  });

  test('should navigate back from Classes Create to Classes list', async ({ classesCreatePage }) => {
    await test.step('Navigate to Classes Create', async () => {
      await classesCreatePage.goto();
    });

    await test.step('Click Go Back and verify navigation', async () => {
      await classesCreatePage.clickGoBack();
      await expect(classesCreatePage.page).toHaveURL(/\/classes/);
    });
  });

  test('should navigate to Subjects Create from Subjects list', async ({ subjectsListPage }) => {
    await test.step('Navigate to Subjects list', async () => {
      await subjectsListPage.goto();
    });

    await test.step('Click Create and verify navigation', async () => {
      await subjectsListPage.clickCreate();
      await expect(subjectsListPage.page).toHaveURL(/\/subjects\/create/);
    });
  });

  test('should navigate via breadcrumb home link', async ({ page }) => {
    await test.step('Navigate to Subjects list', async () => {
      await page.goto(ROUTES.SUBJECTS_LIST);
    });

    await test.step('Click breadcrumb home and verify root URL', async () => {
      const homeBreadcrumb = page.locator('[aria-label="Breadcrumb"] a, [aria-label="Breadcrumb"] button').first();
      await homeBreadcrumb.click();
      await expect(page).toHaveURL(/\//);
    });
  });

  test('should maintain sidebar navigation across all pages', async ({ sidebarPage }) => {
    await test.step('Verify sidebar links on Dashboard', async () => {
      await sidebarPage.goto(ROUTES.DASHBOARD);
      await sidebarPage.verifyAllLinksVisible();
    });

    await test.step('Verify sidebar links on Subjects list', async () => {
      await sidebarPage.goto(ROUTES.SUBJECTS_LIST);
      await expect(sidebarPage.homeLink).toBeVisible();
      await expect(sidebarPage.classesLink).toBeVisible();
    });

    await test.step('Verify sidebar links on Classes list', async () => {
      await sidebarPage.goto(ROUTES.CLASSES_LIST);
      await expect(sidebarPage.homeLink).toBeVisible();
      await expect(sidebarPage.subjectsLink).toBeVisible();
    });
  });
});

test.describe('URL Direct Access', () => {
  test.beforeEach(async ({ apiMock }) => {
    await apiMock.setupFullAppMocks();
  });

  test('should load Dashboard directly via URL', async ({ dashboardPage }) => {
    await test.step('Navigate to root and verify Dashboard', async () => {
      await dashboardPage.goto();
      await expect(dashboardPage.dashboardText).toBeVisible();
    });
  });

  test('should load Subjects list directly via URL', async ({ subjectsListPage }) => {
    await test.step('Navigate to /subjects and verify page title', async () => {
      await subjectsListPage.goto();
      await expect(subjectsListPage.pageTitle).toBeVisible();
    });
  });

  test('should load Classes list directly via URL', async ({ classesListPage }) => {
    await test.step('Navigate to /classes and verify page title', async () => {
      await classesListPage.goto();
      await expect(classesListPage.pageTitle).toBeVisible();
    });
  });

  test('should load Classes Create directly via URL', async ({ classesCreatePage }) => {
    await test.step('Navigate to /classes/create and verify page title', async () => {
      await classesCreatePage.goto();
      await expect(classesCreatePage.pageTitle).toBeVisible();
    });
  });
});

test.describe('Browser Back/Forward Navigation', () => {
  test.beforeEach(async ({ apiMock }) => {
    await apiMock.setupFullAppMocks();
  });

  test('should navigate back correctly using browser back button', async ({ page }) => {
    await test.step('Build history: Dashboard -> Subjects', async () => {
      await page.goto(ROUTES.DASHBOARD);
      await page.goto(ROUTES.SUBJECTS_LIST);
    });

    await test.step('Go back and verify Dashboard', async () => {
      await page.goBack();
      await expect(page).toHaveURL(/\//);
    });
  });

  test('should navigate forward correctly using browser forward button', async ({ page }) => {
    await test.step('Build history and go back', async () => {
      await page.goto(ROUTES.DASHBOARD);
      await page.goto(ROUTES.SUBJECTS_LIST);
      await page.goBack();
    });

    await test.step('Go forward and verify Subjects', async () => {
      await page.goForward();
      await expect(page).toHaveURL(/\/subjects/);
    });
  });

  test('should maintain correct state after navigation history', async ({ page }) => {
    await test.step('Build history: Dashboard -> Classes -> Subjects', async () => {
      await page.goto(ROUTES.DASHBOARD);
      await page.goto(ROUTES.CLASSES_LIST);
      await page.goto(ROUTES.SUBJECTS_LIST);
    });

    await test.step('Go back and verify Classes', async () => {
      await page.goBack();
      await expect(page).toHaveURL(/\/classes/);
    });

    await test.step('Go back again and verify Dashboard', async () => {
      await page.goBack();
      await expect(page).toHaveURL(/\//);
    });
  });
});
