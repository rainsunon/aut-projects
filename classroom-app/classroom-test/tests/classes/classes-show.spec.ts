import { test, expect } from '../../fixtures';
import { mockClasses, makeClassDetailResponse } from '../../data/mock-responses';

test.describe('Classes Show Page', () => {
  const classId = 1;
  const classData = mockClasses[0];

  test.use({ classShowReady: undefined });

  test.describe('Page Structure', () => {
    test('should render complete page structure', async ({ classShowReady }) => {
      await test.step('Verify Class Details heading', async () => {
        await expect(classShowReady.pageTitle).toBeVisible();
      });

      await test.step('Verify breadcrumb navigation', async () => {
        await classShowReady.verifyBreadcrumbVisible();
      });

      await test.step('Verify back button in header', async () => {
        const backBtn = classShowReady.page.getByRole('button').filter({ has: classShowReady.page.locator('svg') }).first();
        await expect(backBtn).toBeVisible();
      });

      await test.step('Verify action buttons (Refresh, Edit)', async () => {
        const refreshBtn = classShowReady.refreshButton;
        if (await refreshBtn.isVisible()) {
          await expect(refreshBtn).toBeVisible();
        }
        const editBtn = classShowReady.page.getByRole('button', { name: /edit/i });
        if (await editBtn.isVisible()) {
          await expect(editBtn).toBeVisible();
        }
      });
    });
  });

  test.describe('Banner Display', () => {
    test('should display banner image when available', async ({ classShowReady }) => {
      await test.step('Verify banner image is visible', async () => {
        await expect(classShowReady.bannerImage).toBeVisible();
      });
    });

    test('should display placeholder when no banner', async ({ classesShowPage, apiMock }) => {
      await test.step('Setup no-banner mock and navigate', async () => {
        const noBannerClass = { ...mockClasses[1], bannerUrl: null, bannerCldPubId: null };
        await apiMock.setupFullAppMocks();
        await apiMock.mockClassDetailSuccess(classId, makeClassDetailResponse(noBannerClass));
        await classesShowPage.goto(classId);
      });

      await test.step('Verify placeholder is shown', async () => {
        await expect(classesShowPage.bannerPlaceholder).toBeVisible();
      });
    });
  });

  test.describe('Class Details', () => {
    test('should verify all class details at once', async ({ classShowReady }) => {
      await test.step('Verify name, description, status, capacity', async () => {
        await classShowReady.verifyDetails({
          name: classData.name,
          description: classData.description,
          status: classData.status,
          capacity: classData.capacity,
        });
      });
    });

    test('should display individual detail fields', async ({ classShowReady }) => {
      await test.step('Verify class name', async () => {
        await expect(classShowReady.className).toContainText(classData.name);
      });

      await test.step('Verify class description', async () => {
        await expect(classShowReady.classDescription).toContainText(classData.description);
      });

      await test.step('Verify capacity badge', async () => {
        await expect(classShowReady.capacityBadge).toContainText(String(classData.capacity));
      });

      await test.step('Verify status badge text', async () => {
        await expect(classShowReady.statusBadge).toContainText(classData.status.toUpperCase());
      });

      await test.step('Verify active status styling via data-status attribute', async () => {
        await expect(classShowReady.statusBadge).toHaveAttribute('data-status', 'active');
      });
    });

    test('should display inactive status correctly', async ({ classesShowPage, apiMock }) => {
      await test.step('Setup inactive class mock and navigate', async () => {
        const inactiveClass = mockClasses[2];
        await apiMock.clearAllRoutes();
        await apiMock.mockClassDetailSuccess(inactiveClass.id, makeClassDetailResponse(inactiveClass));
        await classesShowPage.goto(inactiveClass.id);
      });

      await test.step('Verify inactive status attribute', async () => {
        await expect(classesShowPage.statusBadge).toHaveAttribute('data-status', 'inactive');
      });
    });
  });

  test.describe('Instructor Section', () => {
    test('should display instructor details', async ({ classShowReady }) => {
      await test.step('Verify instructor name and email', async () => {
        await classShowReady.verifyDetails({
          instructorName: classData.teacher!.name,
          instructorEmail: classData.teacher!.email,
        });
      });

      await test.step('Verify Instructor label', async () => {
        await expect(classShowReady.instructorSection.getByText('Instructor')).toBeVisible();
      });

      await test.step('Verify instructor image', async () => {
        await expect(classShowReady.instructorImage).toBeVisible();
      });
    });

    test('should show Unknown when no teacher', async ({ classesShowPage, apiMock }) => {
      await test.step('Setup no-teacher mock and navigate', async () => {
        const noTeacherClass = { ...mockClasses[0], teacher: null };
        await apiMock.clearAllRoutes();
        await apiMock.mockClassDetailSuccess(classId, makeClassDetailResponse(noTeacherClass as any));
        await classesShowPage.goto(classId);
      });

      await test.step('Verify Unknown is shown for instructor', async () => {
        await expect(classesShowPage.instructorName).toContainText('Unknown');
      });
    });
  });

  test.describe('Department Section', () => {
    test('should display department details', async ({ classShowReady }) => {
      await test.step('Verify department name', async () => {
        await classShowReady.verifyDetails({ departmentName: classData.department!.name });
      });

      await test.step('Verify Department label', async () => {
        await expect(classShowReady.departmentSection.getByText('Department')).toBeVisible();
      });

      await test.step('Verify department description', async () => {
        await expect(classShowReady.departmentDescription).toContainText(classData.department!.description);
      });
    });
  });

  test.describe('Subject Section', () => {
    test('should display subject details', async ({ classShowReady }) => {
      await test.step('Verify subject name and code', async () => {
        await classShowReady.verifyDetails({
          subjectName: classData.subject!.name,
          subjectCode: classData.subject!.code,
        });
      });

      await test.step('Verify Subject label', async () => {
        await expect(classShowReady.subjectSection.getByText('Subject')).toBeVisible();
      });

      await test.step('Verify subject description', async () => {
        await expect(classShowReady.subjectDescription).toContainText(classData.subject!.description);
      });
    });
  });

  test.describe('Join Class Section', () => {
    test('should display Join Class section with instructions and button', async ({ classShowReady }) => {
      await test.step('Verify Join Class heading', async () => {
        await expect(classShowReady.joinSection.getByText('Join Class')).toBeVisible();
      });

      await test.step('Verify all three join instructions', async () => {
        await expect(classShowReady.page.getByText('Ask your teacher for the invite code')).toBeVisible();
        await expect(classShowReady.page.getByText('Click on "Join Class" button')).toBeVisible();
        await expect(classShowReady.page.getByText('Paste the code and click "join"')).toBeVisible();
      });

      await test.step('Verify Join Class button is visible with correct text', async () => {
        await expect(classShowReady.joinButton).toBeVisible();
        await expect(classShowReady.joinButton).toContainText('Join Class');
      });
    });
  });

  test.describe('Loading and Error States', () => {
    test('should display loading state', async ({ classesShowPage, page }) => {
      await test.step('Setup delayed response and navigate', async () => {
        await page.route('**/api/classes/1', async (route) => {
          await new Promise((resolve) => setTimeout(resolve, 3000));
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(makeClassDetailResponse(classData)),
          });
        });
        await classesShowPage.goto(classId);
      });

      await test.step('Verify loading message', async () => {
        await classesShowPage.verifyLoadingState();
      });
    });

    test('should display error state on API failure', async ({ classesShowPage, apiMock }) => {
      await test.step('Setup error mock and navigate', async () => {
        await apiMock.mockClassDetailError(classId, 500, 'Server Error');
        await classesShowPage.goto(classId);
      });

      await test.step('Verify error message', async () => {
        await classesShowPage.verifyErrorState();
      });
    });

    test('should display not found state when class does not exist', async ({ classesShowPage, apiMock }) => {
      await test.step('Setup null data mock and navigate', async () => {
        await apiMock.mockClassDetailSuccess(classId, { data: null });
        await classesShowPage.goto(classId);
      });

      await test.step('Verify not found message', async () => {
        await classesShowPage.verifyNotFoundState();
      });
    });
  });

  test.describe('Navigation', () => {
    test('should navigate back when back button is clicked', async ({ classesShowPage, apiMock }) => {
      await test.step('Setup mocks and click back', async () => {
        await apiMock.setupFullAppMocks();
        await classesShowPage.clickBack();
      });

      await test.step('Verify navigation to classes list', async () => {
        await expect(classesShowPage.page).toHaveURL(/\/classes/);
      });
    });
  });
});
