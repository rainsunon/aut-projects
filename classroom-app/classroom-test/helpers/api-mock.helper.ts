import { Page, Route } from '@playwright/test';
import { API_ENDPOINTS } from '../data/test-data';

type MockRouteHandler = (route: Route) => Promise<void>;

export class ApiMockHelper {
  constructor(private page: Page) {}

  async mockSubjectsList(handler: MockRouteHandler | Record<string, unknown> = {}) {
    await this.page.route(API_ENDPOINTS.SUBJECTS, async (route) => {
      if (typeof handler === 'function') {
        await handler(route);
      } else {
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(handler) });
      }
    });
  }

  async mockClassesList(handler: MockRouteHandler | Record<string, unknown> = {}) {
    await this.page.route(API_ENDPOINTS.CLASSES, async (route) => {
      if (route.request().method() !== 'GET') {
        await route.continue();
        return;
      }
      if (typeof handler === 'function') {
        await handler(route);
      } else {
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(handler) });
      }
    });
  }

  async mockClassDetail(id: number, handler: MockRouteHandler | Record<string, unknown> = {}) {
    await this.page.route(API_ENDPOINTS.CLASS_BY_ID(id), async (route) => {
      if (typeof handler === 'function') {
        await handler(route);
      } else {
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(handler) });
      }
    });
  }

  async mockTeachersList(handler: MockRouteHandler | Record<string, unknown> = {}) {
    await this.page.route(API_ENDPOINTS.USERS, async (route) => {
      if (typeof handler === 'function') {
        await handler(route);
      } else {
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(handler) });
      }
    });
  }

  async mockAllSubjectsSuccess(response?: Record<string, unknown>) {
    const { makeSubjectsListResponse, mockSubjects } = await import('../data/mock-responses');
    const data = response ?? makeSubjectsListResponse(mockSubjects);
    await this.mockSubjectsList(data);
  }

  async mockAllClassesSuccess(response?: Record<string, unknown>) {
    const { makeClassesListResponse, mockClasses } = await import('../data/mock-responses');
    const data = response ?? makeClassesListResponse(mockClasses);
    await this.mockClassesList(data);
  }

  async mockAllTeachersSuccess(response?: Record<string, unknown>) {
    const { makeTeachersListResponse, mockTeachers } = await import('../data/mock-responses');
    const data = response ?? makeTeachersListResponse(mockTeachers);
    await this.mockTeachersList(data);
  }

  async mockEmptySubjects() {
    await this.mockSubjectsList({ data: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 0 } });
  }

  async mockEmptyClasses() {
    await this.mockClassesList({ data: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 0 } });
  }

  async mockSubjectsError(status = 500, message = 'Internal Server Error') {
    await this.page.route(API_ENDPOINTS.SUBJECTS, async (route) => {
      await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify({ message }) });
    });
  }

  async mockClassesError(status = 500, message = 'Internal Server Error') {
    await this.page.route(API_ENDPOINTS.CLASSES, async (route) => {
      await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify({ message }) });
    });
  }

  async mockClassDetailSuccess(id: number, response?: Record<string, unknown>) {
    const { makeClassDetailResponse, mockClasses } = await import('../data/mock-responses');
    const data = response ?? makeClassDetailResponse(mockClasses.find((c) => c.id === id) ?? mockClasses[0]);
    await this.mockClassDetail(id, data);
  }

  async mockClassDetailError(id: number, status = 500, message = 'Not Found') {
    await this.page.route(API_ENDPOINTS.CLASS_BY_ID(id), async (route) => {
      await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify({ message }) });
    });
  }

  async mockClassCreateSuccess(response?: Record<string, unknown>) {
    const { makeClassCreateResponse, mockClasses } = await import('../data/mock-responses');
    const data = response ?? makeClassCreateResponse(mockClasses[0]);
    await this.page.route(API_ENDPOINTS.CLASSES, async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify(data) });
      } else {
        await route.continue();
      }
    });
  }

  async mockClassCreateError(status = 400, message = 'Validation failed') {
    await this.page.route(API_ENDPOINTS.CLASSES, async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify({ message }) });
      } else {
        await route.continue();
      }
    });
  }

  async setupFullAppMocks() {
    await this.mockAllSubjectsSuccess();
    await this.mockAllClassesSuccess();
    await this.mockAllTeachersSuccess();
  }

  async setupClassCreateMocks() {
    await this.mockAllSubjectsSuccess();
    await this.mockAllTeachersSuccess();
    await this.mockClassCreateSuccess();
  }

  async setupClassShowMocks(classId = 1) {
    await this.mockClassDetailSuccess(classId);
  }

  async clearAllRoutes() {
    await this.page.unrouteAll();
  }
}
