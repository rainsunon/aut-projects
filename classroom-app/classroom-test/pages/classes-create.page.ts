import { Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { ROUTES } from '../data/test-data';
import { SelectComponent } from './components';

export class ClassesCreatePage extends BasePage {
  get pageTitle(): Locator {
    return this.page.getByRole('heading', { name: 'Create a Class' });
  }

  get goBackButton(): Locator {
    return this.page.getByRole('button', { name: 'Go Back' });
  }

  get form(): Locator {
    return this.page.locator('form');
  }

  get bannerUploadArea(): Locator {
    return this.page.locator('.upload-dropzone');
  }

  get bannerPreview(): Locator {
    return this.page.locator('.upload-preview');
  }

  get nameInput(): Locator {
    return this.page.getByRole('textbox', { name: /class name/i });
  }

  get capacityInput(): Locator {
    return this.page.getByRole('spinbutton', { name: /capacity/i });
  }

  get descriptionTextarea(): Locator {
    return this.page.getByRole('textbox', { name: /description/i });
  }

  get submitButton(): Locator {
    return this.page.getByRole('button', { name: /create class/i });
  }

  get createClassLoadingButton(): Locator {
    return this.page.getByRole('button', { name: /creating class/i });
  }

  get formCard(): Locator {
    return this.page.locator('.class-form-card');
  }

  readonly subjectSelect: SelectComponent;
  readonly teacherSelect: SelectComponent;
  readonly statusSelect: SelectComponent;

  constructor(page: import('@playwright/test').Page) {
    super(page);
    this.subjectSelect = SelectComponent.fromLabel(this.page, 'Select a subject');
    this.teacherSelect = SelectComponent.fromLabel(this.page, 'Select a teacher');
    this.statusSelect = SelectComponent.fromLabel(this.page, 'Select status');
  }

  async goto() {
    await super.goto(ROUTES.CLASSES_CREATE);
  }

  async fillName(name: string) {
    await this.nameInput.fill(name);
  }

  async selectSubject(subjectName: string) {
    await this.subjectSelect.selectOption(subjectName);
  }

  async selectTeacher(teacherName: string) {
    await this.teacherSelect.selectOption(teacherName);
  }

  async selectStatus(status: string) {
    await this.statusSelect.selectOption(status);
  }

  async fillCapacity(capacity: string) {
    await this.capacityInput.fill(capacity);
  }

  async fillDescription(description: string) {
    await this.descriptionTextarea.fill(description);
  }

  async clickSubmit() {
    await this.submitButton.click();
  }

  async clickGoBack() {
    await this.goBackButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  async fillCompleteForm(data: {
    name: string;
    capacity: string;
    description: string;
    subject: string;
    teacher: string;
    status: string;
  }) {
    await this.fillName(data.name);
    await this.selectSubject(data.subject);
    await this.selectTeacher(data.teacher);
    await this.selectStatus(data.status);
    await this.fillCapacity(data.capacity);
    await this.fillDescription(data.description);
  }

  async getValidationErrors(): Promise<string[]> {
    const errorLocators = await this.page.locator('[data-slot="form-message"], p.text-destructive').allTextContents();
    return errorLocators.filter((t) => t.trim().length > 0);
  }

  async getValidationMessage(fieldName: string): Promise<Locator> {
    return this.page.locator(`[data-slot="form-message"]`).filter({ hasText: new RegExp(fieldName, 'i') });
  }

  async getErrorForField(fieldLabel: string): Promise<Locator> {
    const fieldGroup = this.page.locator(`:has(> label:text("${fieldLabel}"))`);
    return fieldGroup.locator('[data-slot="form-message"], p.text-destructive');
  }

  async isSubmitButtonEnabled(): Promise<boolean> {
    return this.submitButton.isEnabled();
  }

  async getRequiredFieldCount(): Promise<number> {
    return this.page.locator('span.text-orange-600').count();
  }

  async hasValidationError(text: string): Promise<boolean> {
    const error = this.page.getByText(new RegExp(text, 'i'));
    return error.isVisible();
  }
}
