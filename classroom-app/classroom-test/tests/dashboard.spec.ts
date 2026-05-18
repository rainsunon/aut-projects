import { test, expect } from '../fixtures';

test.describe('Dashboard Page', () => {
  test.use({ dashboardReady: undefined });

  test('should display Dashboard heading', async ({ dashboardReady }) => {
    await test.step('Verify Dashboard heading is visible', async () => {
      await expect(dashboardReady.dashboardText).toBeVisible();
    });
  });

  test('should have correct page URL', async ({ dashboardReady }) => {
    await test.step('Verify URL is root path', async () => {
      await expect(dashboardReady.page).toHaveURL(/\//);
    });
  });

  test('should render within the main layout', async ({ dashboardReady }) => {
    await test.step('Verify header and sidebar are rendered', async () => {
      await dashboardReady.verifyLayoutVisible();
    });
  });

  test('should have breadcrumb navigation', async ({ dashboardReady }) => {
    await test.step('Verify breadcrumb is visible', async () => {
      await dashboardReady.verifyBreadcrumbVisible();
    });
  });

  test('should be the default landing page', async ({ page, apiMock }) => {
    await test.step('Navigate to root and verify Dashboard renders', async () => {
      await apiMock.setupFullAppMocks();
      await page.goto('/');
      await expect(page.getByText('Dashboard')).toBeVisible();
    });
  });
});
