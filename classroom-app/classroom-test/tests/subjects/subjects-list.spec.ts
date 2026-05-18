import { test, expect } from '../../fixtures';
import { mockSubjects, makeSubjectsListResponse, makeFilteredSubjects, makePaginatedSubjects } from '../../data/mock-responses';

test.describe('Subjects List Page', () => {
  test.use({ subjectsListReady: undefined });

  test.describe('Page Structure', () => {
    test('should render complete page structure', async ({ subjectsListReady }) => {
      await test.step('Verify page title is visible', async () => {
        await expect(subjectsListReady.pageTitle).toBeVisible();
      });

      await test.step('Verify breadcrumb navigation', async () => {
        await subjectsListReady.verifyBreadcrumbVisible();
      });

      await test.step('Verify description text', async () => {
        await expect(subjectsListReady.getDescription()).toBeVisible();
      });

      await test.step('Verify search input with placeholder', async () => {
        await subjectsListReady.search.verifyVisible();
        await subjectsListReady.search.verifyPlaceholder('Search by name...');
      });

      await test.step('Verify search icon', async () => {
        await expect(subjectsListReady.search.icon).toBeVisible();
      });

      await test.step('Verify department filter select', async () => {
        await expect(subjectsListReady.departmentSelect.trigger).toBeVisible();
      });

      await test.step('Verify Create button', async () => {
        await expect(subjectsListReady.createButton).toBeVisible();
      });

      await test.step('Verify data table is rendered', async () => {
        await subjectsListReady.dataTable.verifyTableVisible();
      });

      await test.step('Verify column headers', async () => {
        await subjectsListReady.verifyColumns(['Code', 'Name', 'Department', 'Description']);
      });
    });
  });

  test.describe('Data Display', () => {
    test('should display all subject rows from API', async ({ subjectsListReady }) => {
      await test.step('Verify row count matches mock data', async () => {
        const rowCount = await subjectsListReady.getTableRowCount();
        expect(rowCount).toBe(mockSubjects.length);
      });
    });

    test('should display subject details in table rows', async ({ subjectsListReady }) => {
      await test.step('Verify subject code as badge', async () => {
        const row = subjectsListReady.getSubjectRowByName('Introduction to Computer Science');
        await expect(row).toBeVisible();
        await expect(subjectsListReady.dataTable.getBadgeInRow(row, 0)).toContainText('CS101');
      });

      await test.step('Verify department as secondary badge', async () => {
        const row = subjectsListReady.getSubjectRowByName('Introduction to Computer Science');
        await expect(subjectsListReady.dataTable.getBadgeInRow(row, 1)).toContainText('Computer Science');
      });

      await test.step('Verify description in row', async () => {
        const row = subjectsListReady.getSubjectRowByName('Calculus II');
        await expect(row).toContainText('Advanced study of integration');
      });

      await test.step('Verify subject name in row', async () => {
        const row = subjectsListReady.getSubjectRowByName('Quantum Physics');
        await expect(row).toBeVisible();
      });
    });
  });

  test.describe('Search Functionality', () => {
    test('should filter subjects by search query', async ({ subjectsListReady, apiMock }) => {
      await test.step('Setup filtered mock response', async () => {
        await apiMock.clearAllRoutes();
        await apiMock.mockSubjectsList(makeFilteredSubjects(undefined, 'Computer'));
      });

      await test.step('Type search query and verify filtered result', async () => {
        await subjectsListReady.searchForSubject('Computer');
        await expect(subjectsListReady.page.getByText('Introduction to Computer Science')).toBeVisible();
      });
    });

    test('should show no results for non-matching search', async ({ subjectsListReady, apiMock }) => {
      await test.step('Setup empty filtered response', async () => {
        await apiMock.clearAllRoutes();
        await apiMock.mockSubjectsList(makeFilteredSubjects(undefined, 'nonexistent'));
      });

      await test.step('Search and verify empty state', async () => {
        await subjectsListReady.searchForSubject('nonexistent');
        await subjectsListReady.dataTable.verifyEmptyState();
      });
    });

    test('should clear search results when input is cleared', async ({ subjectsListReady, apiMock }) => {
      await test.step('Search with filter and verify filtered results', async () => {
        await apiMock.clearAllRoutes();
        await apiMock.mockSubjectsList(makeFilteredSubjects(undefined, 'Computer'));
        await subjectsListReady.searchForSubject('Computer');
      });

      await test.step('Clear search and verify all results restored', async () => {
        await apiMock.mockSubjectsList(makeSubjectsListResponse(mockSubjects));
        await subjectsListReady.clearSearch();
        const rowCount = await subjectsListReady.getTableRowCount();
        expect(rowCount).toBe(mockSubjects.length);
      });
    });

    test('should update search input value when typing', async ({ subjectsListReady }) => {
      await test.step('Type in search and verify input value', async () => {
        await subjectsListReady.search.input.fill('Math');
        await subjectsListReady.search.verifyValue('Math');
      });
    });
  });

  test.describe('Department Filter', () => {
    test('should display department filter options', async ({ subjectsListReady }) => {
      await test.step('Open dropdown and verify All Departments option', async () => {
        await subjectsListReady.departmentSelect.openDropdown();
        await expect(subjectsListReady.page.getByRole('option', { name: 'All Departments' })).toBeVisible();
      });

      await test.step('Verify specific department options are present', async () => {
        await expect(subjectsListReady.page.getByRole('option', { name: 'Computer Science' })).toBeVisible();
        await expect(subjectsListReady.page.getByRole('option', { name: 'Mathematics' })).toBeVisible();
        await expect(subjectsListReady.page.getByRole('option', { name: 'Physics' })).toBeVisible();
      });
    });

    test('should filter by department selection', async ({ subjectsListReady, apiMock }) => {
      await test.step('Setup filtered mock and select department', async () => {
        await apiMock.clearAllRoutes();
        await apiMock.mockSubjectsList(makeFilteredSubjects('Computer Science'));
        await subjectsListReady.selectDepartment('Computer Science');
      });

      await test.step('Verify filtered results', async () => {
        await expect(subjectsListReady.page.getByText('Introduction to Computer Science')).toBeVisible();
      });
    });

    test('should reset to all departments', async ({ subjectsListReady, apiMock }) => {
      await test.step('Apply department filter', async () => {
        await apiMock.clearAllRoutes();
        await apiMock.mockSubjectsList(makeFilteredSubjects('Computer Science'));
        await subjectsListReady.selectDepartment('Computer Science');
      });

      await test.step('Reset filter and verify all results', async () => {
        await apiMock.mockSubjectsList(makeSubjectsListResponse(mockSubjects));
        await subjectsListReady.selectAllDepartments();
        const rowCount = await subjectsListReady.getTableRowCount();
        expect(rowCount).toBe(mockSubjects.length);
      });
    });
  });

  test.describe('Pagination', () => {
    test('should display pagination controls', async ({ subjectsListReady }) => {
      await test.step('Verify page info is visible', async () => {
        await subjectsListReady.pagination.verifyVisible();
      });

      await test.step('Verify row count is displayed', async () => {
        await expect(subjectsListReady.pagination.rowCount).toBeVisible();
      });

      await test.step('Verify previous button is disabled on first page', async () => {
        await subjectsListReady.pagination.verifyPrevDisabled();
      });

      await test.step('Verify page size selector is visible', async () => {
        await expect(subjectsListReady.pagination.rowsPerPageSelect).toBeVisible();
      });
    });

    test('should enable next button when more pages exist', async ({ subjectsListReady, apiMock }) => {
      await test.step('Setup paginated mock and verify next button enabled', async () => {
        await apiMock.clearAllRoutes();
        await apiMock.mockSubjectsList(makePaginatedSubjects(1, 2));
        await subjectsListReady.pagination.verifyNextEnabled();
      });
    });
  });

  test.describe('Empty State', () => {
    test('should display empty state when no subjects exist', async ({ subjectsListPage, apiMock }) => {
      await test.step('Setup empty response and navigate', async () => {
        await apiMock.setupFullAppMocks();
        await apiMock.mockEmptySubjects();
        await subjectsListPage.goto();
      });

      await test.step('Verify empty state and message', async () => {
        await subjectsListPage.dataTable.verifyEmptyState();
        await expect(subjectsListPage.dataTable.emptyStateMessage).toBeVisible();
      });
    });
  });

  test.describe('Error Handling', () => {
    test('should handle API error gracefully', async ({ subjectsListPage, apiMock }) => {
      await test.step('Setup error response and navigate', async () => {
        await apiMock.mockSubjectsError(500);
        await subjectsListPage.goto();
      });

      await test.step('Verify table still renders', async () => {
        await subjectsListPage.dataTable.verifyTableVisible();
      });
    });
  });

  test.describe('Navigation', () => {
    test('should navigate to Create page on Create button click', async ({ subjectsListReady }) => {
      await test.step('Click Create button and verify URL', async () => {
        await subjectsListReady.clickCreate();
        await expect(subjectsListReady.page).toHaveURL(/\/subjects\/create/);
      });
    });

    test('should have breadcrumb home link', async ({ subjectsListReady }) => {
      await test.step('Verify breadcrumb home link exists', async () => {
        await expect(subjectsListReady.breadcrumbHome).toBeVisible();
      });
    });
  });

  test.describe('Loading State', () => {
    test('should show loading spinner during data fetch', async ({ subjectsListPage, page }) => {
      await test.step('Setup delayed response and navigate', async () => {
        await page.route('**/api/subjects**', async (route) => {
          await new Promise((resolve) => setTimeout(resolve, 2000));
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(makeSubjectsListResponse(mockSubjects)),
          });
        });
        await subjectsListPage.goto();
      });

      await test.step('Verify loading spinner is visible', async () => {
        await subjectsListPage.dataTable.verifyLoadingVisible();
      });
    });
  });
});
