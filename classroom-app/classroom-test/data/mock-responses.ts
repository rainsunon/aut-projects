import { DEPARTMENTS } from './test-data';

export const mockSubjects = [
  {
    id: 1,
    code: 'CS101',
    name: 'Introduction to Computer Science',
    department: { name: 'Computer Science', description: 'Study of computation and information' },
    description: 'An introductory course covering fundamental concepts of CS.',
    createdAt: '2025-01-15T10:00:00Z',
  },
  {
    id: 2,
    code: 'MATH201',
    name: 'Calculus II',
    department: { name: 'Mathematics', description: 'Study of quantity and change' },
    description: 'Advanced study of integration, sequences, and series.',
    createdAt: '2025-02-10T10:00:00Z',
  },
  {
    id: 3,
    code: 'PHY301',
    name: 'Quantum Physics',
    department: { name: 'Physics', description: 'Study of matter and energy' },
    description: 'Introduction to quantum mechanics and wave functions.',
    createdAt: '2025-03-05T10:00:00Z',
  },
  {
    id: 4,
    code: 'ENG102',
    name: 'Literature and Composition',
    department: { name: 'English', description: 'Study of language and literature' },
    description: 'Critical reading and writing through literary genres.',
    createdAt: '2025-03-20T10:00:00Z',
  },
  {
    id: 5,
    code: 'CHEM101',
    name: 'General Chemistry',
    department: { name: 'Chemistry', description: 'Study of substances and reactions' },
    description: 'Fundamentals of chemical reactions and molecular structure.',
    createdAt: '2025-04-01T10:00:00Z',
  },
];

export const mockTeachers = [
  { id: '1', name: 'Dr. John Smith', email: 'john.smith@university.edu', role: 'teacher', image: null, department: 'Computer Science', createdAt: '2025-01-01T00:00:00Z', updatedAt: '2025-01-01T00:00:00Z' },
  { id: '2', name: 'Prof. Jane Doe', email: 'jane.doe@university.edu', role: 'teacher', image: null, department: 'Mathematics', createdAt: '2025-01-01T00:00:00Z', updatedAt: '2025-01-01T00:00:00Z' },
  { id: '3', name: 'Dr. Alan Turing', email: 'alan.turing@university.edu', role: 'teacher', image: null, department: 'Computer Science', createdAt: '2025-01-01T00:00:00Z', updatedAt: '2025-01-01T00:00:00Z' },
];

export const mockClasses = [
  {
    id: 1,
    name: 'CS101 - Section A',
    description: 'Introduction to programming with Python',
    status: 'active',
    capacity: 30,
    courseCode: 'CS101-A',
    courseName: 'Intro to CS - Section A',
    bannerUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
    bannerCldPubId: 'classroom_banners/cs101_a',
    subject: { id: 1, name: 'Introduction to Computer Science', code: 'CS101', department: 'Computer Science', description: 'Intro CS course' },
    teacher: { id: '1', name: 'Dr. John Smith', email: 'john.smith@university.edu' },
    department: { id: 1, name: 'Computer Science', description: 'Study of computation and information' },
    schedules: [],
    inviteCode: 'ABC123',
  },
  {
    id: 2,
    name: 'MATH201 - Section B',
    description: 'Advanced calculus topics including multivariable',
    status: 'active',
    capacity: 25,
    courseCode: 'MATH201-B',
    courseName: 'Calculus II - Section B',
    bannerUrl: null,
    bannerCldPubId: null,
    subject: { id: 2, name: 'Calculus II', code: 'MATH201', department: 'Mathematics', description: 'Advanced calculus' },
    teacher: { id: '2', name: 'Prof. Jane Doe', email: 'jane.doe@university.edu' },
    department: { id: 2, name: 'Mathematics', description: 'Study of quantity and change' },
    schedules: [],
    inviteCode: 'DEF456',
  },
  {
    id: 3,
    name: 'PHY301 - Lab',
    description: 'Quantum physics laboratory experiments',
    status: 'inactive',
    capacity: 15,
    courseCode: 'PHY301-L',
    courseName: 'Quantum Physics Lab',
    bannerUrl: 'https://res.cloudinary.com/demo/image/upload/physics.jpg',
    bannerCldPubId: 'classroom_banners/phy301_l',
    subject: { id: 3, name: 'Quantum Physics', code: 'PHY301', department: 'Physics', description: 'Quantum mechanics' },
    teacher: { id: '1', name: 'Dr. John Smith', email: 'john.smith@university.edu' },
    department: { id: 3, name: 'Physics', description: 'Study of matter and energy' },
    schedules: [],
    inviteCode: 'GHI789',
  },
];

export function makeSubjectsListResponse(subjects = mockSubjects, total?: number) {
  return {
    data: subjects,
    pagination: {
      page: 1,
      limit: 10,
      total: total ?? subjects.length,
      totalPages: Math.ceil((total ?? subjects.length) / 10),
    },
  };
}

export function makeClassesListResponse(classes = mockClasses, total?: number) {
  return {
    data: classes,
    pagination: {
      page: 1,
      limit: 10,
      total: total ?? classes.length,
      totalPages: Math.ceil((total ?? classes.length) / 10),
    },
  };
}

export function makeTeachersListResponse(teachers = mockTeachers) {
  return {
    data: teachers,
    pagination: { page: 1, limit: 100, total: teachers.length, totalPages: 1 },
  };
}

export function makeClassDetailResponse(classData = mockClasses[0]) {
  return { data: classData };
}

export function makeClassCreateResponse(classData = mockClasses[0]) {
  return { data: classData };
}

export function makeErrorResponse(message: string, statusCode = 400) {
  return { message, statusCode };
}

export function makePaginatedSubjects(page = 1, pageSize = 10) {
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  const paged = mockSubjects.slice(start, end);
  return makeSubjectsListResponse(paged, mockSubjects.length);
}

export function makePaginatedClasses(page = 1, pageSize = 10) {
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  const paged = mockClasses.slice(start, end);
  return makeClassesListResponse(paged, mockClasses.length);
}

export function makeFilteredSubjects(department?: string, search?: string) {
  let filtered = [...mockSubjects];
  if (department) {
    filtered = filtered.filter((s) => {
      const deptName = typeof s.department === 'object' ? s.department?.name : s.department;
      return deptName === department;
    });
  }
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter((s) => s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q));
  }
  return makeSubjectsListResponse(filtered, filtered.length);
}

export function makeFilteredClasses(subject?: string, teacher?: string, search?: string) {
  let filtered = [...mockClasses];
  if (subject) {
    filtered = filtered.filter((c) => c.subject?.name === subject);
  }
  if (teacher) {
    filtered = filtered.filter((c) => c.teacher?.name === teacher);
  }
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter((c) => c.name.toLowerCase().includes(q));
  }
  return makeClassesListResponse(filtered, filtered.length);
}

export { DEPARTMENTS };
