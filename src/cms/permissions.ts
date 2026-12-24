import { UserRole } from './types';

export type CmsModule =
  | 'overview'
  | 'students'
  | 'admissions'
  | 'attendance'
  | 'fees'
  | 'examinations'
  | 'faculty'
  | 'notices'
  | 'timetable'
  | 'library'
  | 'events'
  | 'documents'
  | 'certificates'
  | 'reports'
  | 'audit'
  | 'users';

export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'Super Admin',
  principal: 'Principal',
  admin_officer: 'Admin Officer',
  teacher: 'Teacher',
  accounts_officer: 'Accounts Officer',
  examination_officer: 'Examination Officer',
  website_editor: 'Website Editor',
};

export const ROLE_MODULES: Record<UserRole, CmsModule[]> = {
  super_admin: [
    'overview', 'students', 'admissions', 'attendance', 'fees', 'examinations',
    'faculty', 'notices', 'timetable', 'library', 'events', 'documents',
    'certificates', 'reports', 'audit', 'users',
  ],
  principal: [
    'overview', 'students', 'admissions', 'attendance', 'fees', 'examinations',
    'faculty', 'notices', 'timetable', 'library', 'events', 'documents',
    'certificates', 'reports', 'audit',
  ],
  admin_officer: [
    'overview', 'students', 'admissions', 'attendance', 'faculty',
    'notices', 'timetable', 'library', 'events', 'documents', 'certificates', 'reports',
  ],
  teacher: [
    'overview', 'students', 'attendance', 'examinations', 'timetable', 'notices',
  ],
  accounts_officer: [
    'overview', 'students', 'fees', 'reports', 'notices',
  ],
  examination_officer: [
    'overview', 'students', 'examinations', 'notices', 'documents', 'reports',
  ],
  website_editor: [
    'overview', 'notices', 'events', 'documents',
  ],
};

export function canAccessModule(role: UserRole, mod: CmsModule): boolean {
  return ROLE_MODULES[role].includes(mod);
}

export function canWriteFees(role: UserRole): boolean {
  return ['super_admin', 'principal', 'accounts_officer'].includes(role);
}

export function canApproveConcession(role: UserRole): boolean {
  return ['super_admin', 'principal'].includes(role);
}

export function canManageStudents(role: UserRole): boolean {
  return ['super_admin', 'principal', 'admin_officer'].includes(role);
}

export function canManageAdmissions(role: UserRole): boolean {
  return ['super_admin', 'principal', 'admin_officer'].includes(role);
}

export function canEditAttendance(role: UserRole): boolean {
  return ['super_admin', 'principal', 'admin_officer', 'teacher'].includes(role);
}

export function canManageExams(role: UserRole): boolean {
  return ['super_admin', 'principal', 'examination_officer'].includes(role);
}

export function canEnterMarks(role: UserRole): boolean {
  return ['super_admin', 'principal', 'examination_officer', 'teacher'].includes(role);
}

export function canManageNotices(role: UserRole): boolean {
  return ['super_admin', 'principal', 'admin_officer', 'website_editor', 'examination_officer'].includes(role);
}

export function canManageFaculty(role: UserRole): boolean {
  return ['super_admin', 'principal', 'admin_officer'].includes(role);
}
