export type UserRole =
  | 'super_admin'
  | 'principal'
  | 'admin_officer'
  | 'teacher'
  | 'accounts_officer'
  | 'examination_officer'
  | 'website_editor';

export interface StaffProfile {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  phone?: string;
  isActive: boolean;
  mfaEnforced: boolean;
  createdAt: string;
}

export interface DepartmentRecord {
  id: string;
  code: string;
  name: string;
}

export interface ProgramRecord {
  id: string;
  code: string;
  title: string;
  departmentId: string;
  durationYears: number | null;
  affiliation: string;
}

export interface StudentRecord {
  id: string;
  registrationNo: string;
  fullName: string;
  fatherName: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other';
  contactNumber: string;
  address: string;
  department: string;
  program: string;
  className: string;
  section: string;
  academicSession: string;
  admissionDate: string;
  enrollmentStatus: 'Active' | 'Graduated' | 'Transferred' | 'Inactive';
  photoUrl?: string;
}

export interface AdmissionRecord {
  id: string;
  applicationNo: string;
  applicantName: string;
  fatherName: string;
  contactNumber: string;
  program: string;
  academicSession: string;
  previousQualification: string;
  obtainedMarks?: number;
  totalMarks?: number;
  status: 'Pending' | 'Under Review' | 'Approved' | 'Rejected' | 'Enrolled';
  documentName?: string;
  remarks?: string;
  submittedAt: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  registrationNo: string;
  className: string;
  section: string;
  attendanceDate: string;
  status: 'Present' | 'Absent' | 'Leave';
  markedBy: string;
  remarks?: string;
}

export interface FeeAccountRecord {
  id: string;
  studentId: string;
  studentName: string;
  registrationNo: string;
  program: string;
  academicSession: string;
  feeCategory: string;
  billingPeriod: string;
  totalAmount: number;
  concessionAmount: number;
  concessionReason?: string;
  paidAmount: number;
  dueDate: string;
  status: 'Pending' | 'Partial' | 'Paid' | 'Overdue';
}

export interface FeePaymentRecord {
  id: string;
  receiptNo: string;
  feeAccountId: string;
  studentId: string;
  studentName: string;
  registrationNo: string;
  amountPaid: number;
  paymentMethod: 'Cash' | 'Bank Challan' | 'Online Transfer';
  challanNo?: string;
  paymentDate: string;
  collectedBy: string;
}

export interface GradingRule {
  grade: string;
  minPct: number;
}

export interface SubjectRecord {
  id: string;
  code: string;
  title: string;
  program: string;
  className: string;
  maxMarks: number;
  passingMarks: number;
}

export interface ExamRecord {
  id: string;
  title: string;
  program: string;
  className: string;
  academicSession: string;
  examDate: string;
  status: 'Scheduled' | 'Ongoing' | 'Completed' | 'Published';
  gradingRules: GradingRule[];
}

export interface MarkRecord {
  id: string;
  examinationId: string;
  studentId: string;
  studentName: string;
  registrationNo: string;
  subjectId: string;
  subjectTitle: string;
  obtainedMarks: number;
  maxMarks: number;
  enteredBy: string;
}

export interface TeacherRecord {
  id: string;
  employeeId: string;
  fullName: string;
  designation: string;
  department: string;
  subjects: string[];
  assignedClasses: string[];
  contactNumber: string;
  email?: string;
  employmentStatus: 'Active' | 'On Leave' | 'Transferred' | 'Retired';
}

export interface StaffAttendanceRecord {
  id: string;
  teacherId: string;
  teacherName: string;
  attendanceDate: string;
  status: 'Present' | 'Absent' | 'Leave';
}

export interface CmsNoticeRecord {
  id: string;
  title: string;
  category: 'Admissions' | 'Examinations' | 'Events' | 'Official Notice';
  content: string;
  attachmentName?: string;
  status: 'Draft' | 'Scheduled' | 'Published' | 'Archived';
  publishAt?: string;
  updatedAt: string;
}

export interface TimetableRecord {
  id: string;
  dayOfWeek: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  startTime: string;
  endTime: string;
  className: string;
  section: string;
  subjectTitle: string;
  teacherName: string;
  room: string;
}

export interface LibraryBookRecord {
  id: string;
  accessionNo: string;
  title: string;
  author: string;
  category: string;
  totalCopies: number;
  availableCopies: number;
}

export interface LibraryTxRecord {
  id: string;
  bookId: string;
  bookTitle: string;
  borrowerName: string;
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  status: 'Issued' | 'Returned' | 'Overdue';
}

export interface CollegeEventRecord {
  id: string;
  title: string;
  eventDate: string;
  venue: string;
  category: string;
  description: string;
  isPublished: boolean;
}

export interface CmsDocumentRecord {
  id: string;
  title: string;
  category: string;
  fileName: string;
  visibility: 'public' | 'staff' | 'restricted';
  uploadedAt: string;
}

export interface AuditLogRecord {
  id: string;
  actorEmail: string;
  actorRole: UserRole;
  action: string;
  entityType: string;
  entityId?: string;
  summary: string;
  createdAt: string;
}
