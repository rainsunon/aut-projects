import { test, expect } from '../../fixtures';
import { mockClasses, makeClassCreateResponse } from '../../data/mock-responses';

test.describe('Classes Create Page', () => {
  test.use({ classCreateReady: undefined });

  test.describe('Page Structure', () => {
    test('should render complete page structure', async ({ classCreateReady }) => {
      await test.step('Verify page heading', async () => {
        await expect(classCreateReady.pageTitle).toBeVisible();
      });

      await test.step('Verify breadcrumb navigation', async () => {
        await classCreateReady.verifyBreadcrumbVisible();
      });

      await test.step('Verify description text', async () => {
        await expect(classCreateReady.page.getByText('Provide the required information below to add a class')).toBeVisible();
      });

      await test.step('Verify Go Back button', async () => {
        await expect(classCreateReady.goBackButton).toBeVisible();
      });

      await test.step('Verify form card', async () => {
        await expect(classCreateReady.formCard).toBeVisible();
      });

      await test.step('Verify form heading', async () => {
        await expect(classCreateReady.page.getByText('Fill out form')).toBeVisible();
      });
    });
  });

  test.describe('Form Fields', () => {
    test('should display all form fields and controls', async ({ classCreateReady }) => {
      await test.step('Verify Banner Image field and upload area', async () => {
        await expect(classCreateReady.page.getByText('Banner Image')).toBeVisible();
        await expect(classCreateReady.bannerUploadArea).toBeVisible();
        await expect(classCreateReady.page.getByText('Click to upload photo')).toBeVisible();
        await expect(classCreateReady.page.getByText('PNG, JPG up to 5MB')).toBeVisible();
      });

      await test.step('Verify Class Name input with placeholder', async () => {
        await expect(classCreateReady.page.getByText('Class Name')).toBeVisible();
        await expect(classCreateReady.page.getByPlaceholder('Introduction to Biology - Section A')).toBeVisible();
      });

      await test.step('Verify Subject, Teacher, and Status selects', async () => {
        await expect(classCreateReady.page.getByText('Subject')).toBeVisible();
        await expect(classCreateReady.page.getByText('Teacher')).toBeVisible();
        await expect(classCreateReady.page.getByText('Status')).toBeVisible();
      });

      await test.step('Verify Capacity input with placeholder', async () => {
        await expect(classCreateReady.page.getByText('Capacity')).toBeVisible();
        await expect(classCreateReady.page.getByPlaceholder('30')).toBeVisible();
      });

      await test.step('Verify Description textarea with placeholder', async () => {
        await expect(classCreateReady.page.getByText('Description')).toBeVisible();
        await expect(classCreateReady.page.getByPlaceholder('Brief description about the class')).toBeVisible();
      });

      await test.step('Verify submit button', async () => {
        await expect(classCreateReady.submitButton).toBeVisible();
      });

      await test.step('Verify required field indicators', async () => {
        const count = await classCreateReady.getRequiredFieldCount();
        expect(count).toBeGreaterThanOrEqual(4);
      });
    });
  });

  test.describe('Form Input', () => {
    test('should accept text input in form fields', async ({ classCreateReady }) => {
      await test.step('Fill and verify Class Name', async () => {
        await classCreateReady.fillName('Physics 101 - Lab Section');
        await classCreateReady.nameInput.waitFor({ state: 'visible' });
        await expect(classCreateReady.nameInput).toHaveValue('Physics 101 - Lab Section');
      });

      await test.step('Fill and verify Capacity', async () => {
        await classCreateReady.fillCapacity('35');
        await expect(classCreateReady.page.getByPlaceholder('30')).toHaveValue('35');
      });

      await test.step('Fill and verify Description', async () => {
        await classCreateReady.fillDescription('A detailed description of the class content');
        await expect(classCreateReady.descriptionTextarea).toHaveValue('A detailed description of the class content');
      });
    });

    test('should display select dropdown options', async ({ classCreateReady }) => {
      await test.step('Open subject dropdown and verify options', async () => {
        await classCreateReady.subjectSelect.openDropdown();
        await expect(classCreateReady.page.getByRole('option', { name: 'Introduction to Computer Science' })).toBeVisible();
      });

      await test.step('Open teacher dropdown and verify options', async () => {
        await classCreateReady.teacherSelect.openDropdown();
        await expect(classCreateReady.page.getByRole('option', { name: 'Dr. John Smith' })).toBeVisible();
      });

      await test.step('Open status dropdown and verify Active/Inactive', async () => {
        await classCreateReady.statusSelect.openDropdown();
        await expect(classCreateReady.page.getByRole('option', { name: 'Active' })).toBeVisible();
        await expect(classCreateReady.page.getByRole('option', { name: 'Inactive' })).toBeVisible();
      });
    });
  });

  test.describe('Form Validation', () => {
    test('should show validation errors for all required fields', async ({ classCreateReady }) => {
      await test.step('Submit empty form', async () => {
        await classCreateReady.clickSubmit();
      });

      await test.step('Verify class name validation error', async () => {
        await expect(classCreateReady.page.getByText(/class name must be at least 2 characters/i)).toBeVisible();
      });

      await test.step('Verify subject validation error', async () => {
        await expect(classCreateReady.page.getByText(/subject is required/i)).toBeVisible();
      });

      await test.step('Verify teacher validation error', async () => {
        await expect(classCreateReady.page.getByText(/teacher is required/i)).toBeVisible();
      });

      await test.step('Verify banner validation error', async () => {
        await expect(classCreateReady.page.getByText(/banner is required/i)).toBeVisible();
      });
    });

    test('should show validation error for short class name', async ({ classCreateReady }) => {
      await test.step('Fill short name and submit', async () => {
        await classCreateReady.fillName('A');
        await classCreateReady.clickSubmit();
      });

      await test.step('Verify min-length validation message', async () => {
        await expect(classCreateReady.page.getByText(/class name must be at least 2 characters/i)).toBeVisible();
      });
    });
  });

  test.describe('Form Submission', () => {
    test('should show loading state during submission', async ({ classesCreatePage, apiMock, page }) => {
      await test.step('Setup delayed submission mock', async () => {
        await apiMock.setupClassCreateMocks();
        await page.route('**/api/classes', async (route) => {
          if (route.request().method() === 'POST') {
            await new Promise((resolve) => setTimeout(resolve, 2000));
            await route.fulfill({
              status: 201,
              contentType: 'application/json',
              body: JSON.stringify(makeClassCreateResponse(mockClasses[0])),
            });
          } else {
            await route.continue();
          }
        });
      });

      await test.step('Navigate and fill form', async () => {
        await classesCreatePage.goto();
        await classesCreatePage.fillName('Test Class');
        await classesCreatePage.fillCapacity('30');
        await classesCreatePage.fillDescription('Valid description for testing');
      });

      await test.step('Submit and verify loading state', async () => {
        await classesCreatePage.clickSubmit();
        await expect(classesCreatePage.createClassLoadingButton).toBeVisible();
      });
    });
  });

  test.describe('Navigation', () => {
    test('should navigate back when Go Back is clicked', async ({ classCreateReady }) => {
      await test.step('Click Go Back and verify URL', async () => {
        await classCreateReady.clickGoBack();
        await expect(classCreateReady.page).toHaveURL(/\/classes$/);
      });
    });

    test('should display breadcrumb with navigation links', async ({ classCreateReady }) => {
      await test.step('Verify breadcrumb is visible', async () => {
        await classCreateReady.verifyBreadcrumbVisible();
      });
    });
  });
});
