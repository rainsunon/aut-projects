import { test, expect } from '../../fixtures';
import { ROUTES } from '../../data/test-data';

test.describe('Header Component', () => {
  test.use({ dashboardReady: undefined });

  test.describe('Desktop Header', () => {
    test('should display header with theme toggle', async ({ headerPage }) => {
      await test.step('Verify header is visible', async () => {
        await headerPage.verifyHeaderVisible();
      });

      await test.step('Verify theme toggle button', async () => {
        await expect(headerPage.themeToggleButton).toBeVisible();
      });

      await test.step('Verify accessible label on toggle', async () => {
        await expect(headerPage.themeToggleButton).toHaveAccessibleName(/toggle theme/i);
      });
    });

    test('should display header on all pages', async ({ headerPage, apiMock }) => {
      await test.step('Verify header visible on Dashboard, Subjects, and Classes', async () => {
        await apiMock.setupFullAppMocks();
        await headerPage.verifyHeaderOnAllPages();
      });
    });
  });

  test.describe('Theme Toggle', () => {
    test('should toggle theme on click', async ({ headerPage }) => {
      await test.step('Clear theme storage and get initial theme', async () => {
        await headerPage.clearThemeStorage();
      });

      await test.step('Toggle theme and verify it changed', async () => {
        const initialTheme = await headerPage.getCurrentThemeIcon();
        await headerPage.toggleTheme();
        const newTheme = await headerPage.getCurrentThemeIcon();
        expect(newTheme).not.toEqual(initialTheme);
      });
    });

    test('should cycle through light -> dark -> system themes', async ({ headerPage }) => {
      await test.step('Clear theme storage', async () => {
        await headerPage.clearThemeStorage();
      });

      await test.step('Toggle three times through light->dark->system->light', async () => {
        await headerPage.toggleTheme();
        await headerPage.toggleTheme();
        await headerPage.toggleTheme();
        const theme = await headerPage.getCurrentThemeIcon();
        expect(theme).toBe('sun');
      });
    });

    test('should apply dark class to HTML element when dark theme is selected', async ({ headerPage }) => {
      await test.step('Clear storage and toggle to dark', async () => {
        await headerPage.clearThemeStorage();
        await headerPage.toggleTheme();
      });

      await test.step('Verify dark class is present', async () => {
        const isDark = await headerPage.isDarkMode();
        expect(isDark).toBe(true);
      });
    });

    test('should remove dark class when light theme is restored', async ({ headerPage }) => {
      await test.step('Clear storage and cycle back to light', async () => {
        await headerPage.clearThemeStorage();
        await headerPage.toggleTheme();
        await headerPage.toggleTheme();
        await headerPage.toggleTheme();
      });

      await test.step('Verify dark class is removed', async () => {
        const isDark = await headerPage.isDarkMode();
        expect(isDark).toBe(false);
      });
    });
  });

  test.describe('Theme Persistence', () => {
    test('should persist theme selection after page reload', async ({ headerPage }) => {
      await test.step('Toggle theme to dark', async () => {
        await headerPage.toggleTheme();
      });

      await test.step('Reload page and verify dark mode persists', async () => {
        await headerPage.page.reload();
        await headerPage.page.waitForLoadState('networkidle');
        const isDark = await headerPage.isDarkMode();
        expect(isDark).toBe(true);
      });
    });
  });
});
