export const DEPARTMENTS = [
  'Computer Science',
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'English',
  'History',
  'Geography',
  'Economics',
  'Business Administration',
  'Engineering',
  'Psychology',
  'Sociology',
  'Political Science',
  'Philosophy',
  'Education',
  'Fine Arts',
  'Music',
  'Physical Education',
  'Law',
];

export const DEPARTMENT_OPTIONS = DEPARTMENTS.map((dept) => ({ value: dept, label: dept }));

export const BASE_URL = 'http://localhost:8000/api';

export const AUTH_FILE = 'auth.json';

export const AUTH = {
  EMAIL: process.env.TEST_USER_EMAIL ?? 'admin@university.edu',
  PASSWORD: process.env.TEST_USER_PASSWORD ?? 'password123',
  LOGIN_API: `${BASE_URL}/auth/login`,
  LOGIN_PAGE: '/login',
} as const;

export const ROUTES = {
  DASHBOARD: '/',
  SUBJECTS_LIST: '/subjects',
  SUBJECTS_CREATE: '/subjects/create',
  CLASSES_LIST: '/classes',
  CLASSES_CREATE: '/classes/create',
  CLASSES_SHOW: (id: string | number) => `/classes/show/${id}`,
} as const;

export const STATUS_OPTIONS = ['active', 'inactive'] as const;

export const API_ENDPOINTS = {
  SUBJECTS: `${BASE_URL}/subjects`,
  CLASSES: `${BASE_URL}/classes`,
  USERS: `${BASE_URL}/users`,
  SUBJECT_BY_ID: (id: number) => `${BASE_URL}/subjects/${id}`,
  CLASS_BY_ID: (id: number) => `${BASE_URL}/classes/${id}`,
} as const;

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 20, 30, 40, 50],
} as const;

export const VALIDATION_MESSAGES = {
  CLASS_NAME_MIN: 'Class name must be at least 2 characters',
  CLASS_NAME_MAX: 'Class name must be at most 50 characters',
  DESCRIPTION_MIN: 'Description must be at least 5 characters',
  SUBJECT_REQUIRED: 'Subject is required',
  TEACHER_REQUIRED: 'Teacher is required',
  CAPACITY_MIN: 'Capacity must be at least 1',
  STATUS_REQUIRED: 'Please select a status',
  BANNER_REQUIRED: 'Class banner is required',
  BANNER_REF_REQUIRED: 'Banner reference is required',
} as const;
