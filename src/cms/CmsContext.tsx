import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  checkSupabaseConnection,
  clearRecoveryUrlParamsToAdmin,
  ConnectionCheckResult,
  formatSupabaseErrorMessage,
  getInitialRecoveryState,
  getPasswordRecoveryRedirectUrl,
  getSupabaseClient,
  isSupabaseConfigured,
  SUPABASE_ENV_STATUS,
} from './supabaseClient';
import {
  AdmissionRecord,
  AttendanceRecord,
  AuditLogRecord,
  CmsDocumentRecord,
  CmsNoticeRecord,
  CollegeEventRecord,
  DepartmentRecord,
  ExamRecord,
  FeeAccountRecord,
  FeePaymentRecord,
  GradingRule,
  LibraryBookRecord,
  LibraryTxRecord,
  MarkRecord,
  ProgramRecord,
  StaffAttendanceRecord,
  StaffProfile,
  StudentRecord,
  SubjectRecord,
  TeacherRecord,
  TimetableRecord,
  UserRole,
} from './types';

function makeId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isUuid(value?: string | null): value is string {
  return Boolean(value && UUID_REGEX.test(value));
}

function asUuidOrNull(value?: string | null): string | null {
  return isUuid(value) ? value : null;
}

const DEFAULT_GRADING_RULES: GradingRule[] = [
  { grade: 'A+', minPct: 80 },
  { grade: 'A', minPct: 70 },
  { grade: 'B', minPct: 60 },
  { grade: 'C', minPct: 50 },
  { grade: 'D', minPct: 40 },
  { grade: 'F', minPct: 0 },
];

// Institutional structure only (no fabricated people, students, or financial figures)
const INITIAL_DEPARTMENTS: DepartmentRecord[] = [
  { id: 'dept-acc', code: 'ACC', name: 'Accounting & Finance' },
  { id: 'dept-com', code: 'COM', name: 'Commerce & Management' },
  { id: 'dept-eco', code: 'ECO', name: 'Economics & Mathematics' },
  { id: 'dept-it', code: 'IT', name: 'Computer Science & IT' },
  { id: 'dept-hum', code: 'HUM', name: 'Languages & Humanities' },
];

const INITIAL_PROGRAMS: ProgramRecord[] = [
  {
    id: 'prog-dcom',
    code: 'D.Com',
    title: 'Diploma in Commerce',
    departmentId: 'dept-com',
    durationYears: 2,
    affiliation: 'PBTE Lahore',
  },
  {
    id: 'prog-icom',
    code: 'I.Com',
    title: 'I.Com (Commerce)',
    departmentId: 'dept-com',
    durationYears: 2,
    affiliation: 'BISE Sargodha (Confirm)',
  },
  {
    id: 'prog-ics',
    code: 'ICS',
    title: 'ICS (General Science)',
    departmentId: 'dept-it',
    durationYears: 2,
    affiliation: 'BISE Sargodha (Confirm)',
  },
  {
    id: 'prog-adp',
    code: 'ADP',
    title: 'Associate Degree Program (Commerce)',
    departmentId: 'dept-acc',
    durationYears: 2,
    affiliation: 'University of the Punjab (Historic / Confirm)',
  },
  {
    id: 'prog-fait',
    code: 'FA-IT',
    title: 'FA-IT',
    departmentId: 'dept-hum',
    durationYears: null,
    affiliation: 'BISE Sargodha (Confirm)',
  },
  {
    id: 'prog-dit',
    code: 'DIT',
    title: 'DIT (Diploma in Information Technology)',
    departmentId: 'dept-it',
    durationYears: null,
    affiliation: 'PBTE Lahore (Confirm)',
  },
];

interface CmsContextValue {
  mode: 'supabase-live' | 'preview-memory';
  isConfigured: boolean;
  authLoading: boolean;
  dataLoading: boolean;
  currentUser: StaffProfile | null;
  connectionStatus: ConnectionCheckResult | null;
  checkingConnection: boolean;
  runConnectionCheck: () => Promise<ConnectionCheckResult>;
  refreshAllFromSupabase: () => Promise<void>;
  signInWithSupabase: (email: string, password: string) => Promise<{ error?: string }>;
  resetPasswordWithSupabase: (email: string) => Promise<{ error?: string; redirectUrl?: string }>;
  updatePasswordWithSupabase: (newPassword: string) => Promise<{ error?: string }>;
  cancelPasswordRecovery: () => Promise<void>;
  isPasswordRecovery: boolean;
  recoverySessionReady: boolean;
  recoveryError: string | null;
  signOut: () => Promise<void>;
  enterPreviewRole: (role: UserRole, fullName?: string) => void;
  exitPreview: () => void;

  // Data collections
  departments: DepartmentRecord[];
  programs: ProgramRecord[];
  students: StudentRecord[];
  admissions: AdmissionRecord[];
  attendance: AttendanceRecord[];
  staffAttendance: StaffAttendanceRecord[];
  feeAccounts: FeeAccountRecord[];
  feePayments: FeePaymentRecord[];
  subjects: SubjectRecord[];
  examinations: ExamRecord[];
  marks: MarkRecord[];
  teachers: TeacherRecord[];
  notices: CmsNoticeRecord[];
  timetable: TimetableRecord[];
  books: LibraryBookRecord[];
  libraryTx: LibraryTxRecord[];
  events: CollegeEventRecord[];
  documents: CmsDocumentRecord[];
  auditLogs: AuditLogRecord[];
  staffProfiles: StaffProfile[];

  // Toast feedback
  adminNotice: string | null;
  notify: (msg: string) => void;

  // Mutations (all append audit logs)
  addStudent: (student: Omit<StudentRecord, 'id'>) => Promise<void>;
  updateStudent: (id: string, patch: Partial<StudentRecord>) => Promise<void>;
  addAdmission: (admission: Omit<AdmissionRecord, 'id' | 'submittedAt'>) => Promise<void>;
  updateAdmissionStatus: (id: string, status: AdmissionRecord['status'], remarks?: string) => Promise<void>;
  enrollAdmissionAsStudent: (admissionId: string, section: string) => Promise<void>;
  saveAttendanceBatch: (entries: Omit<AttendanceRecord, 'id'>[]) => Promise<void>;
  saveStaffAttendance: (entries: Omit<StaffAttendanceRecord, 'id'>[]) => Promise<void>;
  addFeeAccount: (acc: Omit<FeeAccountRecord, 'id'>) => Promise<void>;
  applyConcession: (accountId: string, amount: number, reason: string) => Promise<void>;
  recordFeePayment: (payment: Omit<FeePaymentRecord, 'id' | 'receiptNo' | 'collectedBy'>) => Promise<FeePaymentRecord | null>;
  addSubject: (subj: Omit<SubjectRecord, 'id'>) => Promise<void>;
  addExamination: (exam: Omit<ExamRecord, 'id'>) => Promise<void>;
  updateExamStatus: (id: string, status: ExamRecord['status']) => Promise<void>;
  upsertMark: (mark: Omit<MarkRecord, 'id' | 'enteredBy'>) => Promise<void>;
  addTeacher: (teacher: Omit<TeacherRecord, 'id'>) => Promise<void>;
  updateTeacher: (id: string, patch: Partial<TeacherRecord>) => Promise<void>;
  addNotice: (notice: Omit<CmsNoticeRecord, 'id' | 'updatedAt'>) => Promise<void>;
  updateNotice: (id: string, patch: Partial<CmsNoticeRecord>) => Promise<void>;
  addTimetableEntry: (entry: Omit<TimetableRecord, 'id'>) => Promise<void>;
  deleteTimetableEntry: (id: string) => Promise<void>;
  addBook: (book: Omit<LibraryBookRecord, 'id'>) => Promise<void>;
  issueBook: (bookId: string, borrowerName: string, dueDate: string) => Promise<void>;
  returnBook: (txId: string) => Promise<void>;
  addEvent: (event: Omit<CollegeEventRecord, 'id'>) => Promise<void>;
  toggleEventPublished: (id: string) => Promise<void>;
  addDocument: (doc: Omit<CmsDocumentRecord, 'id' | 'uploadedAt'>) => Promise<void>;
  updateStaffRole: (profileId: string, role: UserRole) => Promise<void>;
  toggleStaffActive: (profileId: string) => Promise<void>;
}

const CmsContext = createContext<CmsContextValue | undefined>(undefined);

export function CmsProvider({ children }: { children: React.ReactNode }) {
  const supabase = getSupabaseClient();
  const mode: 'supabase-live' | 'preview-memory' = isSupabaseConfigured ? 'supabase-live' : 'preview-memory';

  const initialRecovery = getInitialRecoveryState();
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [dataLoading, setDataLoading] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<StaffProfile | null>(null);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState<boolean>(
    initialRecovery.isRecoveryUrl
  );
  const [recoverySessionReady, setRecoverySessionReady] = useState<boolean>(false);
  const [recoveryError, setRecoveryError] = useState<string | null>(
    initialRecovery.errorDescription
      ? formatSupabaseErrorMessage(initialRecovery.errorDescription)
      : null
  );
  const [adminNotice, setAdminNotice] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionCheckResult | null>(null);
  const [checkingConnection, setCheckingConnection] = useState<boolean>(false);

  const [departments, setDepartments] = useState<DepartmentRecord[]>(INITIAL_DEPARTMENTS);
  const [programs, setPrograms] = useState<ProgramRecord[]>(INITIAL_PROGRAMS);
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [admissions, setAdmissions] = useState<AdmissionRecord[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [staffAttendance, setStaffAttendance] = useState<StaffAttendanceRecord[]>([]);
  const [feeAccounts, setFeeAccounts] = useState<FeeAccountRecord[]>([]);
  const [feePayments, setFeePayments] = useState<FeePaymentRecord[]>([]);
  const [subjects, setSubjects] = useState<SubjectRecord[]>([]);
  const [examinations, setExaminations] = useState<ExamRecord[]>([]);
  const [marks, setMarks] = useState<MarkRecord[]>([]);
  const [teachers, setTeachers] = useState<TeacherRecord[]>([]);
  const [notices, setNotices] = useState<CmsNoticeRecord[]>([]);
  const [timetable, setTimetable] = useState<TimetableRecord[]>([]);
  const [books, setBooks] = useState<LibraryBookRecord[]>([]);
  const [libraryTx, setLibraryTx] = useState<LibraryTxRecord[]>([]);
  const [events, setEvents] = useState<CollegeEventRecord[]>([]);
  const [documents, setDocuments] = useState<CmsDocumentRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [staffProfiles, setStaffProfiles] = useState<StaffProfile[]>([]);

  const isLiveSession = Boolean(
    supabase && currentUser && currentUser.email !== 'preview-session@local'
  );

  const notify = useCallback((msg: string) => {
    setAdminNotice(msg);
    window.setTimeout(() => {
      setAdminNotice((curr) => (curr === msg ? null : curr));
    }, 4000);
  }, []);

  const runConnectionCheck = useCallback(async () => {
    setCheckingConnection(true);
    try {
      const result = await checkSupabaseConnection();
      setConnectionStatus(result);
      return result;
    } finally {
      setCheckingConnection(false);
    }
  }, []);

  const findDepartmentId = useCallback(
    (nameOrCode?: string): string | null => {
      if (!nameOrCode) return null;
      const needle = nameOrCode.trim().toLowerCase();
      const match = departments.find(
        (d) => d.name.toLowerCase() === needle || d.code.toLowerCase() === needle
      );
      return asUuidOrNull(match?.id);
    },
    [departments]
  );

  const findProgramId = useCallback(
    (codeOrTitle?: string): string | null => {
      if (!codeOrTitle) return null;
      const needle = codeOrTitle.trim().toLowerCase();
      const match = programs.find(
        (p) =>
          p.code.toLowerCase() === needle ||
          p.title.toLowerCase() === needle ||
          needle.startsWith(p.code.toLowerCase())
      );
      return asUuidOrNull(match?.id);
    },
    [programs]
  );

  const logAction = useCallback(
    (action: string, entityType: string, summary: string, entityId?: string) => {
      const entry: AuditLogRecord = {
        id: makeId(),
        actorEmail: currentUser?.email ?? 'system@local',
        actorRole: currentUser?.role ?? 'super_admin',
        action,
        entityType,
        entityId,
        summary,
        createdAt: new Date().toISOString(),
      };
      setAuditLogs((prev) => [entry, ...prev].slice(0, 250));
      if (supabase && currentUser && currentUser.email !== 'preview-session@local') {
        void supabase
          .from('audit_logs')
          .insert({
            actor_id: currentUser.id,
            actor_email: entry.actorEmail,
            actor_role: entry.actorRole,
            action,
            entity_type: entityType,
            entity_id: entityId ?? null,
            details: { summary },
          })
          .then(({ error }) => {
            if (error) {
              console.warn('Audit log insert skipped:', error.message);
            }
          });
      }
    },
    [currentUser, supabase]
  );

  // Hydrate all RLS-permitted collections for an authenticated staff user
  const loadAllFromSupabase = useCallback(
    async (activeUser: StaffProfile) => {
      if (!supabase || activeUser.email === 'preview-session@local') return;
      setDataLoading(true);
      try {
        const [
          deptRes,
          progRes,
          studRes,
          teachRes,
          admRes,
          subjRes,
          ttRes,
          attRes,
          staffAttRes,
          examRes,
          marksRes,
          feeAccRes,
          feePayRes,
          noticeRes,
          docRes,
          eventRes,
          bookRes,
          libTxRes,
          auditRes,
          profRes,
        ] = await Promise.all([
          supabase.from('departments').select('id, code, name').order('code'),
          supabase.from('programs').select('id, code, title, department_id, duration_years, affiliation').order('code'),
          supabase
            .from('students')
            .select(
              'id, registration_no, full_name, father_name, date_of_birth, gender, contact_number, address, department_id, program_id, class_name, section, academic_session, admission_date, enrollment_status, photo_url'
            )
            .order('created_at', { ascending: false }),
          supabase
            .from('teachers')
            .select(
              'id, employee_id, full_name, designation, department_id, subjects, assigned_classes, contact_number, email, employment_status'
            )
            .order('created_at', { ascending: false }),
          supabase
            .from('admissions')
            .select(
              'id, application_no, applicant_name, father_name, contact_number, program_id, academic_session, previous_qualification, obtained_marks, total_marks, status, documents_urls, remarks, submitted_at'
            )
            .order('submitted_at', { ascending: false }),
          supabase
            .from('subjects')
            .select('id, code, title, program_id, class_name, max_marks, passing_marks')
            .order('code'),
          supabase
            .from('timetable')
            .select('id, day_of_week, start_time, end_time, class_name, section, subject_id, teacher_id, room'),
          supabase
            .from('attendance')
            .select('id, student_id, class_name, section, attendance_date, status, marked_by, remarks')
            .order('attendance_date', { ascending: false })
            .limit(500),
          supabase
            .from('staff_attendance')
            .select('id, teacher_id, attendance_date, status')
            .order('attendance_date', { ascending: false })
            .limit(300),
          supabase
            .from('examinations')
            .select('id, title, program_id, class_name, academic_session, exam_date, status, grading_rules')
            .order('exam_date', { ascending: false }),
          supabase
            .from('marks')
            .select('id, examination_id, student_id, subject_id, obtained_marks, max_marks, entered_by')
            .limit(1000),
          supabase
            .from('fee_accounts')
            .select(
              'id, student_id, academic_session, fee_category, billing_period, total_amount, concession_amount, concession_reason, paid_amount, due_date, status'
            )
            .order('created_at', { ascending: false }),
          supabase
            .from('fee_payments')
            .select(
              'id, receipt_no, fee_account_id, student_id, amount_paid, payment_method, challan_no, payment_date, collected_by'
            )
            .order('created_at', { ascending: false }),
          supabase
            .from('notices')
            .select('id, title, category, content, attachment_url, status, publish_at, updated_at')
            .order('updated_at', { ascending: false }),
          supabase
            .from('documents')
            .select('id, title, category, file_url, visibility, created_at')
            .order('created_at', { ascending: false }),
          supabase
            .from('events')
            .select('id, title, event_date, venue, category, description, is_published')
            .order('event_date', { ascending: false }),
          supabase
            .from('library_books')
            .select('id, accession_no, title, author, category, total_copies, available_copies')
            .order('created_at', { ascending: false }),
          supabase
            .from('library_transactions')
            .select('id, book_id, borrower_name, issue_date, due_date, return_date, status')
            .order('created_at', { ascending: false }),
          supabase
            .from('audit_logs')
            .select('id, actor_email, actor_role, action, entity_type, entity_id, details, created_at')
            .order('created_at', { ascending: false })
            .limit(200),
          supabase
            .from('profiles')
            .select('id, email, full_name, role_slug, phone, is_active, mfa_enforced, created_at')
            .order('created_at', { ascending: false }),
        ]);

        const deptMap = new Map<string, string>();
        if (!deptRes.error && deptRes.data && deptRes.data.length > 0) {
          const loadedDepts: DepartmentRecord[] = deptRes.data.map((r) => {
            deptMap.set(r.id, r.name);
            return { id: r.id, code: r.code, name: r.name };
          });
          setDepartments(loadedDepts);
        }

        const progMap = new Map<string, string>();
        if (!progRes.error && progRes.data && progRes.data.length > 0) {
          const loadedProgs: ProgramRecord[] = progRes.data.map((r) => {
            progMap.set(r.id, r.code);
            return {
              id: r.id,
              code: r.code,
              title: r.title,
              departmentId: r.department_id ?? '',
              durationYears: r.duration_years != null ? Number(r.duration_years) : null,
              affiliation: r.affiliation ?? '',
            };
          });
          setPrograms(loadedProgs);
        }

        const studentMap = new Map<string, { fullName: string; registrationNo: string; program: string }>();
        if (!studRes.error && studRes.data) {
          const loadedStudents: StudentRecord[] = studRes.data.map((r) => {
            const programLabel = (r.program_id && progMap.get(r.program_id)) || r.class_name;
            studentMap.set(r.id, {
              fullName: r.full_name,
              registrationNo: r.registration_no,
              program: programLabel,
            });
            return {
              id: r.id,
              registrationNo: r.registration_no,
              fullName: r.full_name,
              fatherName: r.father_name,
              dateOfBirth: r.date_of_birth,
              gender: r.gender,
              contactNumber: r.contact_number,
              address: r.address,
              department: (r.department_id && deptMap.get(r.department_id)) || 'Commerce & Management',
              program: programLabel,
              className: r.class_name,
              section: r.section,
              academicSession: r.academic_session,
              admissionDate: r.admission_date,
              enrollmentStatus: r.enrollment_status,
              photoUrl: r.photo_url ?? undefined,
            };
          });
          setStudents(loadedStudents);
        }

        const teacherMap = new Map<string, string>();
        if (!teachRes.error && teachRes.data) {
          setTeachers(
            teachRes.data.map((r) => {
              teacherMap.set(r.id, r.full_name);
              return {
                id: r.id,
                employeeId: r.employee_id,
                fullName: r.full_name,
                designation: r.designation,
                department: (r.department_id && deptMap.get(r.department_id)) || 'Commerce & Management',
                subjects: Array.isArray(r.subjects) ? r.subjects : [],
                assignedClasses: Array.isArray(r.assigned_classes) ? r.assigned_classes : [],
                contactNumber: r.contact_number,
                email: r.email ?? undefined,
                employmentStatus: r.employment_status,
              };
            })
          );
        }

        if (!admRes.error && admRes.data) {
          setAdmissions(
            admRes.data.map((r) => ({
              id: r.id,
              applicationNo: r.application_no,
              applicantName: r.applicant_name,
              fatherName: r.father_name,
              contactNumber: r.contact_number,
              program: (r.program_id && progMap.get(r.program_id)) || 'D.Com',
              academicSession: r.academic_session,
              previousQualification: r.previous_qualification,
              obtainedMarks: r.obtained_marks != null ? Number(r.obtained_marks) : undefined,
              totalMarks: r.total_marks != null ? Number(r.total_marks) : undefined,
              status: r.status,
              documentName:
                Array.isArray(r.documents_urls) && r.documents_urls.length > 0
                  ? r.documents_urls[0]
                  : undefined,
              remarks: r.remarks ?? undefined,
              submittedAt: r.submitted_at,
            }))
          );
        }

        const subjectMap = new Map<string, string>();
        if (!subjRes.error && subjRes.data) {
          setSubjects(
            subjRes.data.map((r) => {
              subjectMap.set(r.id, r.title);
              return {
                id: r.id,
                code: r.code,
                title: r.title,
                program: (r.program_id && progMap.get(r.program_id)) || '',
                className: r.class_name,
                maxMarks: r.max_marks,
                passingMarks: r.passing_marks,
              };
            })
          );
        }

        const profileMap = new Map<string, string>();
        if (!profRes.error && profRes.data) {
          const loadedProfiles: StaffProfile[] = profRes.data.map((r) => {
            profileMap.set(r.id, r.full_name);
            return {
              id: r.id,
              email: r.email,
              fullName: r.full_name,
              role: r.role_slug as UserRole,
              phone: r.phone ?? undefined,
              isActive: r.is_active,
              mfaEnforced: r.mfa_enforced,
              createdAt: r.created_at,
            };
          });
          setStaffProfiles(loadedProfiles);
        } else {
          setStaffProfiles([activeUser]);
        }

        if (!ttRes.error && ttRes.data) {
          setTimetable(
            ttRes.data.map((r) => ({
              id: r.id,
              dayOfWeek: r.day_of_week,
              startTime: String(r.start_time).slice(0, 5),
              endTime: String(r.end_time).slice(0, 5),
              className: r.class_name,
              section: r.section,
              subjectTitle: (r.subject_id && subjectMap.get(r.subject_id)) || 'Subject',
              teacherName: (r.teacher_id && teacherMap.get(r.teacher_id)) || 'Faculty',
              room: r.room,
            }))
          );
        }

        if (!attRes.error && attRes.data) {
          setAttendance(
            attRes.data.map((r) => {
              const s = studentMap.get(r.student_id);
              return {
                id: r.id,
                studentId: r.student_id,
                studentName: s?.fullName ?? 'Student',
                registrationNo: s?.registrationNo ?? '',
                className: r.class_name,
                section: r.section,
                attendanceDate: r.attendance_date,
                status: r.status,
                markedBy: (r.marked_by && profileMap.get(r.marked_by)) || activeUser.fullName,
                remarks: r.remarks ?? undefined,
              };
            })
          );
        }

        if (!staffAttRes.error && staffAttRes.data) {
          setStaffAttendance(
            staffAttRes.data.map((r) => ({
              id: r.id,
              teacherId: r.teacher_id,
              teacherName: teacherMap.get(r.teacher_id) ?? 'Staff Member',
              attendanceDate: r.attendance_date,
              status: r.status,
            }))
          );
        }

        if (!examRes.error && examRes.data) {
          setExaminations(
            examRes.data.map((r) => ({
              id: r.id,
              title: r.title,
              program: (r.program_id && progMap.get(r.program_id)) || '',
              className: r.class_name,
              academicSession: r.academic_session,
              examDate: r.exam_date,
              status: r.status,
              gradingRules: Array.isArray(r.grading_rules)
                ? (r.grading_rules as GradingRule[])
                : DEFAULT_GRADING_RULES,
            }))
          );
        }

        if (!marksRes.error && marksRes.data) {
          setMarks(
            marksRes.data.map((r) => {
              const s = studentMap.get(r.student_id);
              return {
                id: r.id,
                examinationId: r.examination_id,
                studentId: r.student_id,
                studentName: s?.fullName ?? 'Student',
                registrationNo: s?.registrationNo ?? '',
                subjectId: r.subject_id,
                subjectTitle: subjectMap.get(r.subject_id) ?? 'Subject',
                obtainedMarks: Number(r.obtained_marks),
                maxMarks: Number(r.max_marks),
                enteredBy: (r.entered_by && profileMap.get(r.entered_by)) || activeUser.fullName,
              };
            })
          );
        }

        if (!feeAccRes.error && feeAccRes.data) {
          setFeeAccounts(
            feeAccRes.data.map((r) => {
              const s = studentMap.get(r.student_id);
              return {
                id: r.id,
                studentId: r.student_id,
                studentName: s?.fullName ?? 'Student',
                registrationNo: s?.registrationNo ?? '',
                program: s?.program ?? '',
                academicSession: r.academic_session,
                feeCategory: r.fee_category,
                billingPeriod: r.billing_period,
                totalAmount: Number(r.total_amount),
                concessionAmount: Number(r.concession_amount),
                concessionReason: r.concession_reason ?? undefined,
                paidAmount: Number(r.paid_amount),
                dueDate: r.due_date,
                status: r.status,
              };
            })
          );
        }

        if (!feePayRes.error && feePayRes.data) {
          setFeePayments(
            feePayRes.data.map((r) => {
              const s = studentMap.get(r.student_id);
              return {
                id: r.id,
                receiptNo: r.receipt_no,
                feeAccountId: r.fee_account_id,
                studentId: r.student_id,
                studentName: s?.fullName ?? 'Student',
                registrationNo: s?.registrationNo ?? '',
                amountPaid: Number(r.amount_paid),
                paymentMethod: r.payment_method,
                challanNo: r.challan_no ?? undefined,
                paymentDate: r.payment_date,
                collectedBy: (r.collected_by && profileMap.get(r.collected_by)) || 'Accounts Office',
              };
            })
          );
        }

        if (!noticeRes.error && noticeRes.data) {
          setNotices(
            noticeRes.data.map((r) => ({
              id: r.id,
              title: r.title,
              category: r.category,
              content: r.content,
              attachmentName: r.attachment_url ?? undefined,
              status: r.status,
              publishAt: r.publish_at ?? undefined,
              updatedAt: r.updated_at,
            }))
          );
        }

        if (!docRes.error && docRes.data) {
          setDocuments(
            docRes.data.map((r) => ({
              id: r.id,
              title: r.title,
              category: r.category,
              fileName: r.file_url,
              visibility: r.visibility,
              uploadedAt: r.created_at,
            }))
          );
        }

        if (!eventRes.error && eventRes.data) {
          setEvents(
            eventRes.data.map((r) => ({
              id: r.id,
              title: r.title,
              eventDate: r.event_date,
              venue: r.venue,
              category: r.category,
              description: r.description,
              isPublished: r.is_published,
            }))
          );
        }

        const bookMap = new Map<string, string>();
        if (!bookRes.error && bookRes.data) {
          setBooks(
            bookRes.data.map((r) => {
              bookMap.set(r.id, r.title);
              return {
                id: r.id,
                accessionNo: r.accession_no,
                title: r.title,
                author: r.author,
                category: r.category,
                totalCopies: r.total_copies,
                availableCopies: r.available_copies,
              };
            })
          );
        }

        if (!libTxRes.error && libTxRes.data) {
          setLibraryTx(
            libTxRes.data.map((r) => ({
              id: r.id,
              bookId: r.book_id,
              bookTitle: bookMap.get(r.book_id) ?? 'Book',
              borrowerName: r.borrower_name,
              issueDate: r.issue_date,
              dueDate: r.due_date,
              returnDate: r.return_date ?? undefined,
              status: r.status,
            }))
          );
        }

        if (!auditRes.error && auditRes.data) {
          setAuditLogs(
            auditRes.data.map((r) => ({
              id: r.id,
              actorEmail: r.actor_email ?? 'system',
              actorRole: (r.actor_role as UserRole) ?? 'super_admin',
              action: r.action,
              entityType: r.entity_type,
              entityId: r.entity_id ?? undefined,
              summary:
                r.details && typeof r.details === 'object' && 'summary' in r.details
                  ? String((r.details as { summary?: unknown }).summary ?? '')
                  : r.action,
              createdAt: r.created_at,
            }))
          );
        }
      } finally {
        setDataLoading(false);
      }
    },
    [supabase]
  );

  const refreshAllFromSupabase = useCallback(async () => {
    if (currentUser && isLiveSession) {
      await loadAllFromSupabase(currentUser);
    }
  }, [currentUser, isLiveSession, loadAllFromSupabase]);

  // Sync real Supabase Auth session if configured
  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;
    const loadProfile = async (userId: string, email: string) => {
      const { data } = await supabase
        .from('profiles')
        .select('id, email, full_name, role_slug, phone, is_active, mfa_enforced, created_at')
        .eq('id', userId)
        .maybeSingle();

      if (!mounted) return;
      if (data && data.is_active) {
        const profile: StaffProfile = {
          id: data.id,
          email: data.email || email,
          fullName: data.full_name,
          role: data.role_slug as UserRole,
          phone: data.phone ?? undefined,
          isActive: data.is_active,
          mfaEnforced: data.mfa_enforced,
          createdAt: data.created_at,
        };
        setCurrentUser(profile);
        void loadAllFromSupabase(profile);
      } else {
        setCurrentUser(null);
      }
      setAuthLoading(false);
    };

    // If landing on an expired/invalid recovery link, clean the URL immediately.
    if (initialRecovery.errorDescription) {
      clearRecoveryUrlParamsToAdmin();
    }

    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;
      if (error && initialRecovery.isRecoveryUrl) {
        setRecoveryError(formatSupabaseErrorMessage(error.message));
        clearRecoveryUrlParamsToAdmin();
        setAuthLoading(false);
        return;
      }
      if (data.session?.user) {
        if (initialRecovery.isRecoveryUrl) {
          setIsPasswordRecovery(true);
          setRecoverySessionReady(true);
          setRecoveryError(null);
          window.setTimeout(() => clearRecoveryUrlParamsToAdmin(), 0);
        }
        void loadProfile(data.session.user.id, data.session.user.email || '');
      } else {
        if (initialRecovery.isRecoveryUrl && !initialRecovery.hasAuthCallbackParams) {
          // Wait briefly in case PKCE/token exchange is still firing PASSWORD_RECOVERY via onAuthStateChange
          setAuthLoading(false);
        } else {
          setAuthLoading(false);
        }
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
        setRecoverySessionReady(Boolean(session?.user));
        setRecoveryError(null);
        // Strip sensitive recovery tokens from browser URL bar once session is established.
        window.setTimeout(() => clearRecoveryUrlParamsToAdmin(), 0);
      }
      if (session?.user) {
        void loadProfile(session.user.id, session.user.email || '');
      } else {
        setCurrentUser(null);
        setAuthLoading(false);
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [supabase, loadAllFromSupabase, initialRecovery.errorDescription, initialRecovery.hasAuthCallbackParams, initialRecovery.isRecoveryUrl]);

  // Fetch public published notices & events from Supabase when configured
  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('notices')
      .select('id, title, category, content, attachment_url, status, publish_at, updated_at')
      .eq('status', 'Published')
      .order('updated_at', { ascending: false })
      .limit(30)
      .then(({ data }) => {
        if (data && data.length > 0) {
          setNotices(
            data.map((row) => ({
              id: row.id,
              title: row.title,
              category: row.category,
              content: row.content,
              attachmentName: row.attachment_url ?? undefined,
              status: row.status,
              publishAt: row.publish_at ?? undefined,
              updatedAt: row.updated_at,
            }))
          );
        }
      });

    supabase
      .from('events')
      .select('id, title, event_date, venue, category, description, is_published')
      .eq('is_published', true)
      .order('event_date', { ascending: false })
      .limit(30)
      .then(({ data }) => {
        if (data && data.length > 0) {
          setEvents(
            data.map((row) => ({
              id: row.id,
              title: row.title,
              eventDate: row.event_date,
              venue: row.venue,
              category: row.category,
              description: row.description,
              isPublished: row.is_published,
            }))
          );
        }
      });
  }, [supabase]);

  const signInWithSupabase = async (email: string, password: string) => {
    if (!supabase) {
      return {
        error:
          SUPABASE_ENV_STATUS.urlError ||
          SUPABASE_ENV_STATUS.projectWarning ||
          'Supabase environment variables (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) are not configured.',
      };
    }
    if (SUPABASE_ENV_STATUS.projectMismatch) {
      return {
        error:
          SUPABASE_ENV_STATUS.projectWarning ||
          'VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY belong to different Supabase projects.',
      };
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      return { error: 'Please enter both your email address and password.' };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });
    if (error) {
      return {
        error: formatSupabaseErrorMessage(error.message, error.code, error.status),
      };
    }
    if (data.user) {
      const { data: profile, error: profErr } = await supabase
        .from('profiles')
        .select('id, is_active')
        .eq('id', data.user.id)
        .maybeSingle();
      if (profErr) {
        await supabase.auth.signOut();
        return {
          error: `Unable to verify staff profile: ${formatSupabaseErrorMessage(
            profErr.message,
            profErr.code
          )}`,
        };
      }
      if (!profile || !profile.is_active) {
        await supabase.auth.signOut();
        return {
          error:
            'Your account is authenticated, but no active staff profile was found in public.profiles. Ask the Super Admin to activate your role using the bootstrap SQL.',
        };
      }
    }
    notify('Signed in successfully.');
    return {};
  };

  const resetPasswordWithSupabase = async (email: string) => {
    if (!supabase) {
      return { error: SUPABASE_ENV_STATUS.urlError || 'Supabase is not configured.' };
    }
    const redirectTo = getPasswordRecoveryRedirectUrl();
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
    if (error) return { error: formatSupabaseErrorMessage(error.message) };
    return { redirectUrl: redirectTo };
  };

  const updatePasswordWithSupabase = async (newPassword: string) => {
    if (!supabase) {
      return { error: SUPABASE_ENV_STATUS.urlError || 'Supabase is not configured.' };
    }
    if (newPassword.length < 8) {
      return { error: 'Password must be at least 8 characters long.' };
    }
    const { data, error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      return { error: formatSupabaseErrorMessage(error.message) };
    }

    setIsPasswordRecovery(false);
    setRecoverySessionReady(false);
    setRecoveryError(null);
    clearRecoveryUrlParamsToAdmin();

    // Re-verify active staff profile authorization after password change.
    if (data.user) {
      const { data: profile, error: profErr } = await supabase
        .from('profiles')
        .select('id, email, full_name, role_slug, phone, is_active, mfa_enforced, created_at')
        .eq('id', data.user.id)
        .maybeSingle();

      if (profErr || !profile || !profile.is_active) {
        await supabase.auth.signOut();
        setCurrentUser(null);
        notify('Password updated. Ask the Super Admin to activate your staff profile before signing in.');
        return {};
      }
    }

    notify('Password updated successfully. You are now signed in.');
    return {};
  };

  const cancelPasswordRecovery = async () => {
    setIsPasswordRecovery(false);
    setRecoverySessionReady(false);
    setRecoveryError(null);
    clearRecoveryUrlParamsToAdmin();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setCurrentUser(null);
  };

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setCurrentUser(null);
    notify('Signed out of the admin session.');
  };

  const enterPreviewRole = (role: UserRole, fullName?: string) => {
    const profile: StaffProfile = {
      id: makeId(),
      email: 'preview-session@local',
      fullName: fullName?.trim() || 'Preview Session User',
      role,
      isActive: true,
      mfaEnforced: false,
      createdAt: new Date().toISOString(),
    };
    setCurrentUser(profile);
    setStaffProfiles((prev) => (prev.length === 0 ? [profile] : prev));
    notify(`Entered in-memory preview workspace as ${role.replace('_', ' ')}.`);
  };

  const exitPreview = () => {
    setCurrentUser(null);
  };

  const addStudent = async (student: Omit<StudentRecord, 'id'>) => {
    const next: StudentRecord = { ...student, id: makeId() };
    if (supabase && isLiveSession) {
      const { error } = await supabase.from('students').insert({
        id: next.id,
        registration_no: next.registrationNo,
        full_name: next.fullName,
        father_name: next.fatherName,
        date_of_birth: next.dateOfBirth,
        gender: next.gender,
        contact_number: next.contactNumber,
        address: next.address,
        department_id: findDepartmentId(next.department),
        program_id: findProgramId(next.program),
        class_name: next.className,
        section: next.section,
        academic_session: next.academicSession,
        admission_date: next.admissionDate,
        enrollment_status: next.enrollmentStatus,
        photo_url: next.photoUrl ?? null,
        created_by: asUuidOrNull(currentUser?.id),
      });
      if (error) {
        notify(`Database error: ${error.message}`);
        return;
      }
    }
    setStudents((prev) => [next, ...prev]);
    logAction('CREATE', 'student', `Registered student ${next.registrationNo} (${next.fullName})`, next.id);
    notify(`Student ${next.registrationNo} added.`);
  };

  const updateStudent = async (id: string, patch: Partial<StudentRecord>) => {
    if (supabase && isLiveSession) {
      const dbPatch: Record<string, unknown> = {};
      if (patch.enrollmentStatus !== undefined) dbPatch.enrollment_status = patch.enrollmentStatus;
      if (patch.contactNumber !== undefined) dbPatch.contact_number = patch.contactNumber;
      if (patch.address !== undefined) dbPatch.address = patch.address;
      if (patch.className !== undefined) dbPatch.class_name = patch.className;
      if (patch.section !== undefined) dbPatch.section = patch.section;
      if (patch.program !== undefined) dbPatch.program_id = findProgramId(patch.program);
      if (patch.department !== undefined) dbPatch.department_id = findDepartmentId(patch.department);
      const { error } = await supabase.from('students').update(dbPatch).eq('id', id);
      if (error) {
        notify(`Database error: ${error.message}`);
        return;
      }
    }
    setStudents((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
    logAction('UPDATE', 'student', `Updated student record ${id}`, id);
    notify('Student record updated.');
  };

  const addAdmission = async (admission: Omit<AdmissionRecord, 'id' | 'submittedAt'>) => {
    const next: AdmissionRecord = { ...admission, id: makeId(), submittedAt: new Date().toISOString() };
    if (supabase && isLiveSession) {
      const { error } = await supabase.from('admissions').insert({
        id: next.id,
        application_no: next.applicationNo,
        applicant_name: next.applicantName,
        father_name: next.fatherName,
        contact_number: next.contactNumber,
        program_id: findProgramId(next.program),
        academic_session: next.academicSession,
        previous_qualification: next.previousQualification,
        obtained_marks: next.obtainedMarks ?? null,
        total_marks: next.totalMarks ?? null,
        status: next.status,
        documents_urls: next.documentName ? [next.documentName] : [],
        remarks: next.remarks ?? null,
        submitted_at: next.submittedAt,
      });
      if (error) {
        notify(`Database error: ${error.message}`);
        return;
      }
    }
    setAdmissions((prev) => [next, ...prev]);
    logAction('CREATE', 'admission', `Logged admission application ${next.applicationNo} (${next.applicantName})`, next.id);
    notify(`Application ${next.applicationNo} created.`);
  };

  const updateAdmissionStatus = async (id: string, status: AdmissionRecord['status'], remarks?: string) => {
    if (supabase && isLiveSession) {
      const { error } = await supabase
        .from('admissions')
        .update({
          status,
          remarks: remarks ?? null,
          reviewed_by: asUuidOrNull(currentUser?.id),
        })
        .eq('id', id);
      if (error) {
        notify(`Database error: ${error.message}`);
        return;
      }
    }
    setAdmissions((prev) => prev.map((a) => (a.id === id ? { ...a, status, remarks: remarks ?? a.remarks } : a)));
    logAction('STATUS_CHANGE', 'admission', `Updated admission ${id} status to ${status}`, id);
    notify(`Admission marked as ${status}.`);
  };

  const enrollAdmissionAsStudent = async (admissionId: string, section: string) => {
    const adm = admissions.find((a) => a.id === admissionId);
    if (!adm) return;
    const regNo = `GACC-${new Date().getFullYear()}-${String(students.length + 1).padStart(4, '0')}`;
    await addStudent({
      registrationNo: regNo,
      fullName: adm.applicantName,
      fatherName: adm.fatherName,
      dateOfBirth: '2006-01-01',
      gender: 'Male',
      contactNumber: adm.contactNumber,
      address: 'Jauharabad, District Khushab',
      department: 'Commerce & Management',
      program: adm.program,
      className: `${adm.program} Part I`,
      section: section || 'A',
      academicSession: adm.academicSession,
      admissionDate: new Date().toISOString().slice(0, 10),
      enrollmentStatus: 'Active',
    });
    await updateAdmissionStatus(admissionId, 'Enrolled', `Enrolled as ${regNo}`);
  };

  const saveAttendanceBatch = async (entries: Omit<AttendanceRecord, 'id'>[]) => {
    if (supabase && isLiveSession && entries.length > 0) {
      const rows = entries.map((e) => ({
        student_id: e.studentId,
        class_name: e.className,
        section: e.section,
        attendance_date: e.attendanceDate,
        status: e.status,
        remarks: e.remarks ?? null,
        marked_by: asUuidOrNull(currentUser?.id),
        updated_by: asUuidOrNull(currentUser?.id),
      }));
      const { error } = await supabase
        .from('attendance')
        .upsert(rows, { onConflict: 'student_id,attendance_date' });
      if (error) {
        notify(`Database error: ${error.message}`);
        return;
      }
    }
    setAttendance((prev) => {
      const next = [...prev];
      entries.forEach((entry) => {
        const idx = next.findIndex(
          (item) => item.studentId === entry.studentId && item.attendanceDate === entry.attendanceDate
        );
        if (idx >= 0) {
          next[idx] = { ...entry, id: next[idx].id };
        } else {
          next.unshift({ ...entry, id: makeId() });
        }
      });
      return next;
    });
    logAction('UPSERT', 'attendance', `Saved ${entries.length} student attendance records`);
    notify(`Saved attendance for ${entries.length} student(s).`);
  };

  const saveStaffAttendance = async (entries: Omit<StaffAttendanceRecord, 'id'>[]) => {
    if (supabase && isLiveSession && entries.length > 0) {
      const rows = entries.map((e) => ({
        teacher_id: e.teacherId,
        attendance_date: e.attendanceDate,
        status: e.status,
        marked_by: asUuidOrNull(currentUser?.id),
      }));
      const { error } = await supabase
        .from('staff_attendance')
        .upsert(rows, { onConflict: 'teacher_id,attendance_date' });
      if (error) {
        notify(`Database error: ${error.message}`);
        return;
      }
    }
    setStaffAttendance((prev) => {
      const next = [...prev];
      entries.forEach((entry) => {
        const idx = next.findIndex(
          (item) => item.teacherId === entry.teacherId && item.attendanceDate === entry.attendanceDate
        );
        if (idx >= 0) next[idx] = { ...entry, id: next[idx].id };
        else next.unshift({ ...entry, id: makeId() });
      });
      return next;
    });
    logAction('UPSERT', 'staff_attendance', `Recorded staff attendance (${entries.length} entries)`);
    notify('Staff attendance saved.');
  };

  const addFeeAccount = async (acc: Omit<FeeAccountRecord, 'id'>) => {
    const next: FeeAccountRecord = { ...acc, id: makeId() };
    if (supabase && isLiveSession) {
      const { error } = await supabase.from('fee_accounts').insert({
        id: next.id,
        student_id: next.studentId,
        academic_session: next.academicSession,
        fee_category: next.feeCategory,
        billing_period: next.billingPeriod,
        total_amount: next.totalAmount,
        concession_amount: next.concessionAmount,
        concession_reason: next.concessionReason ?? null,
        paid_amount: next.paidAmount,
        due_date: next.dueDate,
        status: next.status,
      });
      if (error) {
        notify(`Database error: ${error.message}`);
        return;
      }
    }
    setFeeAccounts((prev) => [next, ...prev]);
    logAction('CREATE', 'fee_account', `Created fee account (${next.feeCategory}) for ${next.registrationNo}`, next.id);
    notify('Fee account created.');
  };

  const applyConcession = async (accountId: string, amount: number, reason: string) => {
    const existing = feeAccounts.find((a) => a.id === accountId);
    if (!existing) return;
    const net = Math.max(0, existing.totalAmount - amount);
    const status: FeeAccountRecord['status'] =
      existing.paidAmount >= net ? 'Paid' : existing.paidAmount > 0 ? 'Partial' : 'Pending';

    if (supabase && isLiveSession) {
      const { error } = await supabase
        .from('fee_accounts')
        .update({
          concession_amount: amount,
          concession_reason: reason,
          concession_approved_by: asUuidOrNull(currentUser?.id),
          status,
        })
        .eq('id', accountId);
      if (error) {
        notify(`Database error: ${error.message}`);
        return;
      }
    }
    setFeeAccounts((prev) =>
      prev.map((acc) =>
        acc.id === accountId ? { ...acc, concessionAmount: amount, concessionReason: reason, status } : acc
      )
    );
    logAction('APPROVE_CONCESSION', 'fee_account', `Approved fee concession PKR ${amount} (${reason})`, accountId);
    notify('Fee concession approved and logged.');
  };

  const recordFeePayment = async (
    payment: Omit<FeePaymentRecord, 'id' | 'receiptNo' | 'collectedBy'>
  ): Promise<FeePaymentRecord | null> => {
    const receiptNo = `RCP-${new Date().getFullYear()}-${String(feePayments.length + 1).padStart(4, '0')}`;
    const next: FeePaymentRecord = {
      ...payment,
      id: makeId(),
      receiptNo,
      collectedBy: currentUser?.fullName || 'Accounts Office',
    };
    const account = feeAccounts.find((a) => a.id === payment.feeAccountId);
    const paid = (account?.paidAmount ?? 0) + payment.amountPaid;
    const net = Math.max(0, (account?.totalAmount ?? 0) - (account?.concessionAmount ?? 0));
    const nextStatus: FeeAccountRecord['status'] = paid >= net ? 'Paid' : 'Partial';

    if (supabase && isLiveSession) {
      const { error: payErr } = await supabase.from('fee_payments').insert({
        id: next.id,
        receipt_no: next.receiptNo,
        fee_account_id: next.feeAccountId,
        student_id: next.studentId,
        amount_paid: next.amountPaid,
        payment_method: next.paymentMethod,
        challan_no: next.challanNo ?? null,
        payment_date: next.paymentDate,
        collected_by: asUuidOrNull(currentUser?.id),
      });
      if (payErr) {
        notify(`Database error: ${payErr.message}`);
        return null;
      }
      await supabase
        .from('fee_accounts')
        .update({ paid_amount: paid, status: nextStatus })
        .eq('id', payment.feeAccountId);
    }

    setFeePayments((prev) => [next, ...prev]);
    setFeeAccounts((prev) =>
      prev.map((acc) =>
        acc.id === payment.feeAccountId ? { ...acc, paidAmount: paid, status: nextStatus } : acc
      )
    );
    logAction('PAYMENT', 'fee_payment', `Collected PKR ${payment.amountPaid} (Receipt ${receiptNo})`, next.id);
    notify(`Payment recorded. Receipt ${receiptNo} ready.`);
    return next;
  };

  const addSubject = async (subj: Omit<SubjectRecord, 'id'>) => {
    const next: SubjectRecord = { ...subj, id: makeId() };
    if (supabase && isLiveSession) {
      const { error } = await supabase.from('subjects').insert({
        id: next.id,
        code: next.code,
        title: next.title,
        program_id: findProgramId(next.program),
        class_name: next.className,
        max_marks: next.maxMarks,
        passing_marks: next.passingMarks,
      });
      if (error) {
        notify(`Database error: ${error.message}`);
        return;
      }
    }
    setSubjects((prev) => [...prev, next]);
    logAction('CREATE', 'subject', `Added subject ${next.code} — ${next.title}`, next.id);
    notify(`Subject ${next.code} added.`);
  };

  const addExamination = async (exam: Omit<ExamRecord, 'id'>) => {
    const next: ExamRecord = { ...exam, id: makeId() };
    if (supabase && isLiveSession) {
      const { error } = await supabase.from('examinations').insert({
        id: next.id,
        title: next.title,
        program_id: findProgramId(next.program),
        class_name: next.className,
        academic_session: next.academicSession,
        exam_date: next.examDate,
        status: next.status,
        grading_rules: next.gradingRules,
        created_by: asUuidOrNull(currentUser?.id),
      });
      if (error) {
        notify(`Database error: ${error.message}`);
        return;
      }
    }
    setExaminations((prev) => [next, ...prev]);
    logAction('CREATE', 'examination', `Created examination: ${next.title}`, next.id);
    notify('Examination created.');
  };

  const updateExamStatus = async (id: string, status: ExamRecord['status']) => {
    if (supabase && isLiveSession) {
      const { error } = await supabase.from('examinations').update({ status }).eq('id', id);
      if (error) {
        notify(`Database error: ${error.message}`);
        return;
      }
    }
    setExaminations((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
    logAction('UPDATE', 'examination', `Updated exam ${id} status to ${status}`, id);
    notify(`Examination marked ${status}.`);
  };

  const upsertMark = async (mark: Omit<MarkRecord, 'id' | 'enteredBy'>) => {
    const enteredBy = currentUser?.fullName || 'Faculty';
    if (supabase && isLiveSession) {
      const { error } = await supabase.from('marks').upsert(
        {
          examination_id: mark.examinationId,
          student_id: mark.studentId,
          subject_id: mark.subjectId,
          obtained_marks: mark.obtainedMarks,
          max_marks: mark.maxMarks,
          entered_by: asUuidOrNull(currentUser?.id),
        },
        { onConflict: 'examination_id,student_id,subject_id' }
      );
      if (error) {
        notify(`Database error: ${error.message}`);
        return;
      }
    }
    setMarks((prev) => {
      const idx = prev.findIndex(
        (m) =>
          m.examinationId === mark.examinationId &&
          m.studentId === mark.studentId &&
          m.subjectId === mark.subjectId
      );
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...mark, id: copy[idx].id, enteredBy };
        return copy;
      }
      return [{ ...mark, id: makeId(), enteredBy }, ...prev];
    });
    logAction('UPSERT', 'marks', `Entered ${mark.obtainedMarks}/${mark.maxMarks} for ${mark.studentName} (${mark.subjectTitle})`);
    notify('Marks saved.');
  };

  const addTeacher = async (teacher: Omit<TeacherRecord, 'id'>) => {
    const next: TeacherRecord = { ...teacher, id: makeId() };
    if (supabase && isLiveSession) {
      const { error } = await supabase.from('teachers').insert({
        id: next.id,
        employee_id: next.employeeId,
        full_name: next.fullName,
        designation: next.designation,
        department_id: findDepartmentId(next.department),
        subjects: next.subjects,
        assigned_classes: next.assignedClasses,
        contact_number: next.contactNumber,
        email: next.email ?? null,
        employment_status: next.employmentStatus,
      });
      if (error) {
        notify(`Database error: ${error.message}`);
        return;
      }
    }
    setTeachers((prev) => [next, ...prev]);
    logAction('CREATE', 'teacher', `Added faculty profile ${next.employeeId} (${next.fullName})`, next.id);
    notify('Faculty profile added.');
  };

  const updateTeacher = async (id: string, patch: Partial<TeacherRecord>) => {
    if (supabase && isLiveSession) {
      const dbPatch: Record<string, unknown> = {};
      if (patch.designation !== undefined) dbPatch.designation = patch.designation;
      if (patch.department !== undefined) dbPatch.department_id = findDepartmentId(patch.department);
      if (patch.contactNumber !== undefined) dbPatch.contact_number = patch.contactNumber;
      if (patch.email !== undefined) dbPatch.email = patch.email;
      if (patch.employmentStatus !== undefined) dbPatch.employment_status = patch.employmentStatus;
      if (patch.subjects !== undefined) dbPatch.subjects = patch.subjects;
      if (patch.assignedClasses !== undefined) dbPatch.assigned_classes = patch.assignedClasses;
      const { error } = await supabase.from('teachers').update(dbPatch).eq('id', id);
      if (error) {
        notify(`Database error: ${error.message}`);
        return;
      }
    }
    setTeachers((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    logAction('UPDATE', 'teacher', `Updated faculty profile ${id}`, id);
    notify('Faculty profile updated.');
  };

  const addNotice = async (notice: Omit<CmsNoticeRecord, 'id' | 'updatedAt'>) => {
    const next: CmsNoticeRecord = { ...notice, id: makeId(), updatedAt: new Date().toISOString() };
    if (supabase && isLiveSession) {
      const { error } = await supabase.from('notices').insert({
        id: next.id,
        title: next.title,
        category: next.category,
        content: next.content,
        attachment_url: next.attachmentName ?? null,
        status: next.status,
        publish_at: next.publishAt ?? null,
        published_by: asUuidOrNull(currentUser?.id),
      });
      if (error) {
        notify(`Database error: ${error.message}`);
        return;
      }
    }
    setNotices((prev) => [next, ...prev]);
    logAction('CREATE', 'notice', `${next.status} notice: ${next.title}`, next.id);
    notify(next.status === 'Published' ? 'Notice published to public website.' : 'Notice saved.');
  };

  const updateNotice = async (id: string, patch: Partial<CmsNoticeRecord>) => {
    if (supabase && isLiveSession) {
      const dbPatch: Record<string, unknown> = {};
      if (patch.title !== undefined) dbPatch.title = patch.title;
      if (patch.category !== undefined) dbPatch.category = patch.category;
      if (patch.content !== undefined) dbPatch.content = patch.content;
      if (patch.status !== undefined) dbPatch.status = patch.status;
      if (patch.publishAt !== undefined) dbPatch.publish_at = patch.publishAt;
      const { error } = await supabase.from('notices').update(dbPatch).eq('id', id);
      if (error) {
        notify(`Database error: ${error.message}`);
        return;
      }
    }
    setNotices((prev) =>
      prev.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n))
    );
    logAction('UPDATE', 'notice', `Updated notice ${id}`, id);
    notify('Notice updated.');
  };

  const addTimetableEntry = async (entry: Omit<TimetableRecord, 'id'>) => {
    const next: TimetableRecord = { ...entry, id: makeId() };
    if (supabase && isLiveSession) {
      const matchedSubject = subjects.find((s) => s.title === next.subjectTitle);
      const matchedTeacher = teachers.find((t) => t.fullName === next.teacherName);
      const { error } = await supabase.from('timetable').insert({
        id: next.id,
        day_of_week: next.dayOfWeek,
        start_time: next.startTime,
        end_time: next.endTime,
        class_name: next.className,
        section: next.section,
        subject_id: asUuidOrNull(matchedSubject?.id),
        teacher_id: asUuidOrNull(matchedTeacher?.id),
        room: next.room,
        academic_session: `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`,
      });
      if (error) {
        notify(`Database error: ${error.message}`);
        return;
      }
    }
    setTimetable((prev) => [...prev, next]);
    logAction('CREATE', 'timetable', `Scheduled ${next.subjectTitle} (${next.dayOfWeek} ${next.startTime})`, next.id);
    notify('Timetable slot added.');
  };

  const deleteTimetableEntry = async (id: string) => {
    if (supabase && isLiveSession) {
      const { error } = await supabase.from('timetable').delete().eq('id', id);
      if (error) {
        notify(`Database error: ${error.message}`);
        return;
      }
    }
    setTimetable((prev) => prev.filter((t) => t.id !== id));
    logAction('DELETE', 'timetable', `Removed timetable slot ${id}`, id);
    notify('Timetable slot removed.');
  };

  const addBook = async (book: Omit<LibraryBookRecord, 'id'>) => {
    const next: LibraryBookRecord = { ...book, id: makeId() };
    if (supabase && isLiveSession) {
      const { error } = await supabase.from('library_books').insert({
        id: next.id,
        accession_no: next.accessionNo,
        title: next.title,
        author: next.author,
        category: next.category,
        total_copies: next.totalCopies,
        available_copies: next.availableCopies,
      });
      if (error) {
        notify(`Database error: ${error.message}`);
        return;
      }
    }
    setBooks((prev) => [next, ...prev]);
    logAction('CREATE', 'library_book', `Cataloged book ${next.accessionNo} — ${next.title}`, next.id);
    notify('Book added to catalog.');
  };

  const issueBook = async (bookId: string, borrowerName: string, dueDate: string) => {
    const book = books.find((b) => b.id === bookId);
    if (!book || book.availableCopies <= 0) {
      notify('No available copies to issue.');
      return;
    }
    const tx: LibraryTxRecord = {
      id: makeId(),
      bookId,
      bookTitle: book.title,
      borrowerName,
      issueDate: new Date().toISOString().slice(0, 10),
      dueDate,
      status: 'Issued',
    };
    const nextAvailable = Math.max(0, book.availableCopies - 1);
    if (supabase && isLiveSession) {
      const { error } = await supabase.from('library_transactions').insert({
        id: tx.id,
        book_id: bookId,
        borrower_name: borrowerName,
        issue_date: tx.issueDate,
        due_date: dueDate,
        status: 'Issued',
        processed_by: asUuidOrNull(currentUser?.id),
      });
      if (error) {
        notify(`Database error: ${error.message}`);
        return;
      }
      await supabase.from('library_books').update({ available_copies: nextAvailable }).eq('id', bookId);
    }
    setLibraryTx((prev) => [tx, ...prev]);
    setBooks((prev) =>
      prev.map((b) => (b.id === bookId ? { ...b, availableCopies: nextAvailable } : b))
    );
    logAction('ISSUE', 'library_transaction', `Issued "${book.title}" to ${borrowerName}`, tx.id);
    notify('Book issued successfully.');
  };

  const returnBook = async (txId: string) => {
    const tx = libraryTx.find((t) => t.id === txId);
    if (!tx || tx.status === 'Returned') return;
    const returnDate = new Date().toISOString().slice(0, 10);
    const book = books.find((b) => b.id === tx.bookId);
    const nextAvailable = book ? Math.min(book.totalCopies, book.availableCopies + 1) : 1;

    if (supabase && isLiveSession) {
      const { error } = await supabase
        .from('library_transactions')
        .update({ status: 'Returned', return_date: returnDate })
        .eq('id', txId);
      if (error) {
        notify(`Database error: ${error.message}`);
        return;
      }
      if (book) {
        await supabase.from('library_books').update({ available_copies: nextAvailable }).eq('id', tx.bookId);
      }
    }
    setLibraryTx((prev) =>
      prev.map((t) => (t.id === txId ? { ...t, status: 'Returned', returnDate } : t))
    );
    setBooks((prev) =>
      prev.map((b) => (b.id === tx.bookId ? { ...b, availableCopies: nextAvailable } : b))
    );
    logAction('RETURN', 'library_transaction', `Returned "${tx.bookTitle}" from ${tx.borrowerName}`, txId);
    notify('Book marked returned.');
  };

  const addEvent = async (event: Omit<CollegeEventRecord, 'id'>) => {
    const next: CollegeEventRecord = { ...event, id: makeId() };
    if (supabase && isLiveSession) {
      const { error } = await supabase.from('events').insert({
        id: next.id,
        title: next.title,
        event_date: next.eventDate,
        venue: next.venue,
        category: next.category,
        description: next.description,
        is_published: next.isPublished,
        created_by: asUuidOrNull(currentUser?.id),
      });
      if (error) {
        notify(`Database error: ${error.message}`);
        return;
      }
    }
    setEvents((prev) => [next, ...prev]);
    logAction('CREATE', 'event', `Added event: ${next.title}`, next.id);
    notify('Event saved.');
  };

  const toggleEventPublished = async (id: string) => {
    const existing = events.find((e) => e.id === id);
    if (!existing) return;
    const nextPublished = !existing.isPublished;
    if (supabase && isLiveSession) {
      const { error } = await supabase.from('events').update({ is_published: nextPublished }).eq('id', id);
      if (error) {
        notify(`Database error: ${error.message}`);
        return;
      }
    }
    setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, isPublished: nextPublished } : e)));
    logAction('UPDATE', 'event', `Toggled publish visibility for event ${id}`, id);
    notify('Event visibility updated.');
  };

  const addDocument = async (doc: Omit<CmsDocumentRecord, 'id' | 'uploadedAt'>) => {
    const next: CmsDocumentRecord = { ...doc, id: makeId(), uploadedAt: new Date().toISOString() };
    if (supabase && isLiveSession) {
      const { error } = await supabase.from('documents').insert({
        id: next.id,
        title: next.title,
        category: next.category,
        file_url: next.fileName,
        visibility: next.visibility,
        uploaded_by: asUuidOrNull(currentUser?.id),
      });
      if (error) {
        notify(`Database error: ${error.message}`);
        return;
      }
    }
    setDocuments((prev) => [next, ...prev]);
    logAction('UPLOAD', 'document', `Uploaded document metadata: ${next.title}`, next.id);
    notify('Document record added.');
  };

  const updateStaffRole = async (profileId: string, role: UserRole) => {
    if (supabase && isLiveSession) {
      const { error } = await supabase.from('profiles').update({ role_slug: role }).eq('id', profileId);
      if (error) {
        notify(`Database error: ${error.message}`);
        return;
      }
    }
    setStaffProfiles((prev) => prev.map((p) => (p.id === profileId ? { ...p, role } : p)));
    if (currentUser?.id === profileId) {
      setCurrentUser((prev) => (prev ? { ...prev, role } : prev));
    }
    logAction('ROLE_UPDATE', 'profile', `Assigned role ${role} to user ${profileId}`, profileId);
    notify('User role updated.');
  };

  const toggleStaffActive = async (profileId: string) => {
    const existing = staffProfiles.find((p) => p.id === profileId);
    if (!existing) return;
    const nextActive = !existing.isActive;
    if (supabase && isLiveSession) {
      const { error } = await supabase.from('profiles').update({ is_active: nextActive }).eq('id', profileId);
      if (error) {
        notify(`Database error: ${error.message}`);
        return;
      }
    }
    setStaffProfiles((prev) => prev.map((p) => (p.id === profileId ? { ...p, isActive: nextActive } : p)));
    logAction('TOGGLE_ACTIVE', 'profile', `Toggled account active state for ${profileId}`, profileId);
    notify('Account status updated.');
  };

  return (
    <CmsContext.Provider
      value={{
        mode,
        isConfigured: isSupabaseConfigured,
        authLoading,
        dataLoading,
        currentUser,
        connectionStatus,
        checkingConnection,
        runConnectionCheck,
        refreshAllFromSupabase,
        signInWithSupabase,
        resetPasswordWithSupabase,
        updatePasswordWithSupabase,
        cancelPasswordRecovery,
        isPasswordRecovery,
        recoverySessionReady,
        recoveryError,
        signOut,
        enterPreviewRole,
        exitPreview,
        departments,
        programs,
        students,
        admissions,
        attendance,
        staffAttendance,
        feeAccounts,
        feePayments,
        subjects,
        examinations,
        marks,
        teachers,
        notices,
        timetable,
        books,
        libraryTx,
        events,
        documents,
        auditLogs,
        staffProfiles,
        adminNotice,
        notify,
        addStudent,
        updateStudent,
        addAdmission,
        updateAdmissionStatus,
        enrollAdmissionAsStudent,
        saveAttendanceBatch,
        saveStaffAttendance,
        addFeeAccount,
        applyConcession,
        recordFeePayment,
        addSubject,
        addExamination,
        updateExamStatus,
        upsertMark,
        addTeacher,
        updateTeacher,
        addNotice,
        updateNotice,
        addTimetableEntry,
        deleteTimetableEntry,
        addBook,
        issueBook,
        returnBook,
        addEvent,
        toggleEventPublished,
        addDocument,
        updateStaffRole,
        toggleStaffActive,
      }}
    >
      {children}
    </CmsContext.Provider>
  );
}

export function useCms() {
  const ctx = useContext(CmsContext);
  if (!ctx) throw new Error('useCms must be used inside CmsProvider');
  return ctx;
}
