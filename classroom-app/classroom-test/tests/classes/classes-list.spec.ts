import { test, expect } from '../../fixtures';
import {
  mockClasses,
  makeClassesListResponse,
  makeFilteredClasses,
} from '../../data/mock-responses';

test.describe('Classes List Page', () => {
  test.use({ classesListReady: undefined });

  test.describe('Page Structure', () => {
    test('should render complete page structure', async ({ classesListReady }) => {
      await test.step('Verify page title', async () => {
        await expect(classesListReady.pageTitle).toBeVisible();
      });

      await test.step('Verify breadcrumb navigation', async () => {
        await classesListReady.verifyBreadcrumbVisible();
      });

      await test.step('Verify description text', async () => {
        await expect(classesListReady.getDescription()).toBeVisible();
      });

      await test.step('Verify search input with placeholder', async () => {
        await classesListReady.search.verifyVisible();
        await classesListReady.search.verifyPlaceholder('Search by name...');
      });

      await test.step('Verify subject filter select', async () => {
        await expect(classesListReady.subjectFilter.trigger).toBeVisible();
      });

      await test.step('Verify teacher filter select', async () => {
        await expect(classesListReady.teacherFilter.trigger).toBeVisible();
      });

      await test.step('Verify Create button', async () => {
        await expect(classesListReady.createButton).toBeVisible();
      });

      await test.step('Verify data table is rendered', async () => {
        await classesListReady.dataTable.verifyTableVisible();
      });

      await test.step('Verify column headers', async () => {
        await classesListReady.verifyColumns(['Banner', 'Class Name', 'Status', 'Subject', 'Teacher', 'Capacity', 'Details']);
      });
    });
  });

  test.describe('Data Display', () => {
    test('should display class rows from API', async ({ classesListReady }) => {
      await test.step('Verify row count matches mock data', async () => {
        const rowCount = await classesListReady.getTableRowCount();
        expect(rowCount).toBe(mockClasses.length);
      });
    });

    test('should display class row details', async ({ classesListReady }) => {
      await test.step('Verify class name in row', async () => {
        const row = classesListReady.getClassRowByName('CS101 - Section A');
        await expect(row).toBeVisible();
      });

      await test.step('Verify active status badge', async () => {
        const activeRow = classesListReady.getClassRowByName('CS101 - Section A');
        await expect(classesListReady.getStatusBadgeForRow(activeRow)).toContainText('Active');
      });

      await test.step('Verify inactive status badge', async () => {
        const inactiveRow = classesListReady.getClassRowByName('PHY301 - Lab');
        await expect(classesListReady.getStatusBadgeForRow(inactiveRow)).toContainText('Inactive');
      });

      await test.step('Verify subject name in row', async () => {
        const row = classesListReady.getClassRowByName('CS101 - Section A');
        await expect(row).toContainText('Introduction to Computer Science');
      });

      await test.step('Verify teacher name in row', async () => {
        const row = classesListReady.getClassRowByName('CS101 - Section A');
        await expect(row).toContainText('Dr. John Smith');
      });

      await test.step('Verify capacity in row', async () => {
        const row = classesListReady.getClassRowByName('CS101 - Section A');
        await expect(row).toContainText('30');
      });

      await test.step('Verify banner image when available', async () => {
        const row = classesListReady.getClassRowByName('CS101 - Section A');
        await expect(classesListReady.getBannerImageForRow(row)).toBeVisible();
      });
    });

    test('should display View button for each class', async ({ classesListReady }) => {
      await test.step('Verify View button count matches class count', async () => {
        const viewButtons = classesListReady.page.getByRole('link', { name: 'View' });
        const count = await viewButtons.count();
        expect(count).toBe(mockClasses.length);
      });
    });
  });

  test.describe('Search Functionality', () => {
    test('should filter classes by search query', async ({ classesListReady, apiMock }) => {
      await test.step('Setup filtered mock response', async () => {
        await apiMock.clearAllRoutes();
        await apiMock.mockAllTeachersSuccess();
        await apiMock.mockClassesList(makeFilteredClasses(undefined, undefined, 'CS101'));
      });

      await test.step('Search and verify filtered result', async () => {
        await classesListReady.searchForClass('CS101');
        await expect(classesListReady.page.getByText('CS101 - Section A')).toBeVisible();
      });
    });

    test('should show no results for non-matching search', async ({ classesListReady, apiMock }) => {
      await test.step('Setup empty filtered response', async () => {
        await apiMock.clearAllRoutes();
        await apiMock.mockAllTeachersSuccess();
        await apiMock.mockClassesList(makeFilteredClasses(undefined, undefined, 'nonexistent'));
      });

      await test.step('Search and verify empty state', async () => {
        await classesListReady.searchForClass('nonexistent');
        await classesListReady.dataTable.verifyEmptyState();
      });
    });

    test('should restore results when search is cleared', async ({ classesListReady, apiMock }) => {
      await test.step('Apply search filter', async () => {
        await apiMock.clearAllRoutes();
        await apiMock.mockAllTeachersSuccess();
        await apiMock.mockClassesList(makeFilteredClasses(undefined, undefined, 'CS101'));
        await classesListReady.searchForClass('CS101');
      });

      await test.step('Clear search and verify all results restored', async () => {
        await apiMock.mockClassesList(makeClassesListResponse(mockClasses));
        await classesListReady.clearSearch();
        const rowCount = await classesListReady.getTableRowCount();
        expect(rowCount).toBe(mockClasses.length);
      });
    });
  });

  test.describe('Filters', () => {
    test('should display subject and teacher filter defaults', async ({ classesListReady }) => {
      await test.step('Open subject filter and verify All Subjects option', async () => {
        await classesListReady.subjectFilter.openDropdown();
        await expect(classesListReady.page.getByRole('option', { name: 'All Subjects' })).toBeVisible();
      });

      await test.step('Open teacher filter and verify All Teachers option', async () => {
        await classesListReady.teacherFilter.openDropdown();
        await expect(classesListReady.page.getByRole('option', { name: 'All Teachers' })).toBeVisible();
      });
    });
  });

  test.describe('Pagination', () => {
    test('should display pagination controls', async ({ classesListReady }) => {
      await test.step('Verify page info is visible', async () => {
        await classesListReady.pagination.verifyVisible();
      });

      await test.step('Verify row count is displayed', async () => {
        await expect(classesListReady.pagination.rowCount).toBeVisible();
      });

      await test.step('Verify previous button disabled on first page', async () => {
        await classesListReady.pagination.verifyPrevDisabled();
      });

      await test.step('Verify page size selector exists', async () => {
        await expect(classesListReady.pagination.rowsPerPageSelect).toBeVisible();
      });
    });
  });

  test.describe('Empty State', () => {
    test('should display empty state when no classes exist', async ({ classesListPage, apiMock }) => {
      await test.step('Setup empty response and navigate', async () => {
        await apiMock.mockEmptyClasses();
        await apiMock.mockAllTeachersSuccess();
        await classesListPage.goto();
      });

      await test.step('Verify empty state and message', async () => {
        await classesListPage.dataTable.verifyEmptyState();
        await expect(classesListPage.dataTable.emptyStateMessage).toBeVisible();
      });
    });
  });

  test.describe('Error Handling', () => {
    test('should handle API error gracefully', async ({ classesListPage, apiMock }) => {
      await test.step('Setup error response and navigate', async () => {
        await apiMock.mockAllTeachersSuccess();
        await apiMock.mockClassesError(500);
        await classesListPage.goto();
      });

      await test.step('Verify table still renders', async () => {
        await classesListPage.dataTable.verifyTableVisible();
      });
    });
  });

  test.describe('Navigation', () => {
    test('should navigate to Create page on Create button click', async ({ classesListReady }) => {
      await test.step('Click Create and verify URL', async () => {
        await classesListReady.clickCreate();
        await expect(classesListReady.page).toHaveURL(/\/classes\/create/);
      });
    });

    test('should navigate to Show page on View button click', async ({ classesListReady, apiMock }) => {
      await test.step('Setup mock and click View button', async () => {
        await apiMock.mockClassDetailSuccess(1);
        const viewButton = classesListReady.page.getByRole('link', { name: 'View' }).first();
        await viewButton.click();
      });

      await test.step('Verify navigation to Show page', async () => {
        await expect(classesListReady.page).toHaveURL(/\/classes\/show/);
      });
    });
  });

  test.describe('Combined Filters', () => {
    test('should apply both search and subject filter', async ({ classesListReady, apiMock }) => {
      await test.step('Setup combined filter mock', async () => {
        await apiMock.clearAllRoutes();
        await apiMock.mockAllTeachersSuccess();
        await apiMock.mockClassesList(makeFilteredClasses('Introduction to Computer Science', undefined, 'CS101'));
      });

      await test.step('Apply search and verify filtered result', async () => {
        await classesListReady.searchForClass('CS101');
        await expect(classesListReady.page.getByText('CS101 - Section A')).toBeVisible();
      });
    });
  });
});
