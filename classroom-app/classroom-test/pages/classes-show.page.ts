import { Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { ROUTES } from '../data/test-data';

export class ClassesShowPage extends BasePage {
  get pageTitle(): Locator {
    return this.page.getByRole('heading', { name: 'Class Details' });
  }

  get stateMessage(): Locator {
    return this.page.locator('.state-message');
  }

  get bannerImage(): Locator {
    return this.page.locator('.banner img');
  }

  get bannerPlaceholder(): Locator {
    return this.page.locator('.banner .placeholder');
  }

  get className(): Locator {
    return this.page.locator('.details-header h1');
  }

  get classDescription(): Locator {
    return this.page.locator('.details-header > div:first-child p');
  }

  get capacityBadge(): Locator {
    return this.page.locator('.details-header [data-slot="badge"]').first();
  }

  get statusBadge(): Locator {
    return this.page.locator('.details-header [data-status]');
  }

  get instructorSection(): Locator {
    return this.page.locator('.instructor');
  }

  get instructorName(): Locator {
    return this.page.locator('.instructor > div > div > p:first-child');
  }

  get instructorEmail(): Locator {
    return this.page.locator('.instructor > div > div > p:last-child');
  }

  get instructorImage(): Locator {
    return this.page.locator('.instructor img');
  }

  get departmentSection(): Locator {
    return this.page.locator('.department');
  }

  get departmentName(): Locator {
    return this.page.locator('.department > div > p:first-child');
  }

  get departmentDescription(): Locator {
    return this.page.locator('.department > div > p:last-child');
  }

  get subjectSection(): Locator {
    return this.page.locator('.subject');
  }

  get subjectCode(): Locator {
    return this.page.locator('.subject [data-slot="badge"]');
  }

  get subjectName(): Locator {
    return this.page.locator('.subject > div > p:first-of-type');
  }

  get subjectDescription(): Locator {
    return this.page.locator('.subject > div > p:last-of-type');
  }

  get joinSection(): Locator {
    return this.page.locator('.join');
  }

  get joinButton(): Locator {
    return this.page.locator('.details-card button').last();
  }

  get refreshButton(): Locator {
    return this.page.getByRole('button', { name: /refresh/i });
  }

  goto(classId: number | string = 1) {
    return super.goto(ROUTES.CLASSES_SHOW(String(classId)));
  }

  async clickJoinClass() {
    await this.joinButton.click();
  }

  async clickBack() {
    const backBtn = this.page.getByRole('button').filter({ has: this.page.locator('svg.lucide-arrow-left') });
    await backBtn.click();
    await this.page.waitForLoadState('networkidle');
  }

  async clickRefresh() {
    await this.refreshButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  async verifyDetails(details: {
    name?: string;
    description?: string;
    status?: string;
    capacity?: number | string;
    instructorName?: string;
    instructorEmail?: string;
    departmentName?: string;
    subjectName?: string;
    subjectCode?: string;
  }) {
    if (details.name) await expect(this.className).toContainText(details.name);
    if (details.description) await expect(this.classDescription).toContainText(details.description);
    if (details.status) await expect(this.statusBadge).toContainText(details.status.toUpperCase());
    if (details.capacity) await expect(this.capacityBadge).toContainText(String(details.capacity));
    if (details.instructorName) await expect(this.instructorName).toContainText(details.instructorName);
    if (details.instructorEmail) await expect(this.instructorEmail).toContainText(details.instructorEmail);
    if (details.departmentName) await expect(this.departmentName).toContainText(details.departmentName);
    if (details.subjectName) await expect(this.subjectName).toContainText(details.subjectName);
    if (details.subjectCode) await expect(this.subjectCode).toContainText(details.subjectCode);
  }

  async verifyLoadingState() {
    await expect(this.stateMessage).toContainText('Loading');
  }

  async verifyErrorState() {
    await expect(this.stateMessage).toContainText('Failed to load');
  }

  async verifyNotFoundState() {
    await expect(this.stateMessage).toContainText('not found');
  }
}
