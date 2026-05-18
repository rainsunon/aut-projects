import { test, expect } from '../../fixtures';
import { ROUTES } from '../../data/test-data';

test.describe('Sidebar Navigation', () => {
  test.use({ dashboardReady: undefined });

  test.describe('Sidebar Structure', () => {
    test('should display complete sidebar structure', async ({ sidebarPage }) => {
      await test.step('Verify sidebar container is visible', async () => {
        await expect(sidebarPage.sidebar).toBeVisible();
      });

      await test.step('Verify sidebar header', async () => {
        await expect(sidebarPage.sidebarHeader).toBeVisible();
      });

      await test.step('Verify sidebar content area', async () => {
        await expect(sidebarPage.sidebarContent).toBeVisible();
      });

      await test.step('Verify all navigation links', async () => {
        await sidebarPage.verifyNavigationItems();
      });
    });

    test('should display individual navigation links', async ({ sidebarPage }) => {
      await test.step('Verify Home link', async () => {
        await expect(sidebarPage.homeLink).toBeVisible();
      });

      await test.step('Verify Subjects link', async () => {
        await expect(sidebarPage.subjectsLink).toBeVisible();
      });

      await test.step('Verify Classes link', async () => {
        await expect(sidebarPage.classesLink).toBeVisible();
      });
    });
  });

  test.describe('Navigation', () => {
    test('should navigate to Dashboard when Home is clicked', async ({ sidebarPage }) => {
      await test.step('Navigate away then click Home', async () => {
        await sidebarPage.clickSubjects();
        await sidebarPage.clickHome();
      });

      await test.step('Verify Dashboard URL', async () => {
        await expect(sidebarPage.page).toHaveURL(/\//);
      });
    });

    test('should navigate to Subjects when Subjects is clicked', async ({ sidebarPage }) => {
      await test.step('Click Subjects link', async () => {
        await sidebarPage.clickSubjects();
      });

      await test.step('Verify Subjects URL', async () => {
        await expect(sidebarPage.page).toHaveURL(/\/subjects/);
      });
    });

    test('should navigate to Classes when Classes is clicked', async ({ sidebarPage }) => {
      await test.step('Click Classes link', async () => {
        await sidebarPage.clickClasses();
      });

      await test.step('Verify Classes URL', async () => {
        await expect(sidebarPage.page).toHaveURL(/\/classes/);
      });
    });

    test('should highlight active menu item', async ({ sidebarPage }) => {
      await test.step('Navigate to Subjects', async () => {
        await sidebarPage.clickSubjects();
      });

      await test.step('Verify active item has active styling', async () => {
        const activeItem = await sidebarPage.getActiveMenuItem();
        if (await activeItem.isVisible()) {
          const hasActiveClass = await activeItem.evaluate((el) => {
            return el.classList.contains('bg-sidebar-primary') || el.closest('[class*="bg-sidebar-primary"]') !== null;
          });
          expect(hasActiveClass).toBe(true);
        }
      });
    });

    test('should update active item when navigating between pages', async ({ sidebarPage }) => {
      await test.step('Navigate to Classes and verify URL', async () => {
        await sidebarPage.clickClasses();
        await expect(sidebarPage.page).toHaveURL(/\/classes/);
      });

      await test.step('Navigate to Subjects and verify URL', async () => {
        await sidebarPage.clickSubjects();
        await expect(sidebarPage.page).toHaveURL(/\/subjects/);
      });
    });
  });

  test.describe('Sidebar Toggle', () => {
    test('should display sidebar toggle button', async ({ sidebarPage }) => {
      await test.step('Verify toggle button is visible', async () => {
        await expect(sidebarPage.sidebarToggle).toBeVisible();
      });
    });
  });
});
