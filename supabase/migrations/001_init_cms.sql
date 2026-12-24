-- =============================================================================
-- Govt. Associate College of Commerce, Jauharabad — College Management System
-- Migration: 001_init_cms.sql (Idempotent — Safe to re-run)
-- Dialect: PostgreSQL (Supabase)
-- Security: UUID primary keys, Foreign Keys, Indexes, Triggers, Strict RLS
-- Note: Seeds ONLY structural college departments/programs/subject combinations.
--       NO fake students, teachers, admissions, fees, or marks are inserted.
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 0. SHARED UPDATED_AT TRIGGER FUNCTION
-- -----------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 1. ADMIN USERS & ROLES (RBAC)
-- -----------------------------------------------------------------------------
create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug in (
    'super_admin',
    'principal',
    'admin_officer',
    'teacher',
    'accounts_officer',
    'examination_officer',
    'website_editor'
  )),
  name text not null,
  description text,
  created_at timestamptz not null default now()
);

insert into public.roles (slug, name, description) values
  ('super_admin', 'Super Admin', 'Full system administration, accounts, permissions, and backups.'),
  ('principal', 'Principal', 'Executive oversight across academics, attendance, finance, exams, and approvals.'),
  ('admin_officer', 'Admin Officer', 'Student records, admissions, documents, certificates, and general office.'),
  ('teacher', 'Teacher', 'Assigned class attendance, timetable, subjects, and marks entry (no financial access).'),
  ('accounts_officer', 'Accounts Officer', 'Fee accounts, payments, concessions, receipts, and financial reports (no exam edits).'),
  ('examination_officer', 'Examination Officer', 'Examinations, grading rules, marks verification, and result cards.'),
  ('website_editor', 'Website Editor', 'Public notices, events, gallery, and website content updates.')
on conflict (slug) do nothing;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role_slug text not null references public.roles(slug) default 'teacher',
  phone text,
  is_active boolean not null default true,
  mfa_enforced boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_role on public.profiles(role_slug);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles
  for each row execute function public.handle_updated_at();

-- Security helper functions (SECURITY DEFINER with fixed search_path)
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role_slug from public.profiles where id = auth.uid() and is_active = true;
$$;

create or replace function public.has_any_role(allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_user_role() = any(allowed_roles), false);
$$;

-- -----------------------------------------------------------------------------
-- 2. DEPARTMENTS, COURSES (PROGRAMS) & SUBJECT COMBINATIONS
-- -----------------------------------------------------------------------------
create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_departments_updated_at on public.departments;
create trigger trg_departments_updated_at before update on public.departments
  for each row execute function public.handle_updated_at();

create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title text not null,
  department_id uuid references public.departments(id) on delete set null,
  duration_years numeric(3,1),
  affiliation text,
  shift text not null default '1st Shift',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_programs_updated_at on public.programs;
create trigger trg_programs_updated_at before update on public.programs
  for each row execute function public.handle_updated_at();

create table if not exists public.program_combinations (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.programs(id) on delete cascade,
  shift text not null default '1st Shift',
  subject_combination text not null,
  duration_label text,
  created_at timestamptz not null default now(),
  unique (program_id, shift, subject_combination)
);

-- Seed verified institutional departments & offered programs (NO fake people/records)
insert into public.departments (code, name, description) values
  ('ACC', 'Accounting & Finance', 'Financial accounting, cost accounting, auditing, corporate finance, and taxation.'),
  ('COM', 'Commerce & Management', 'Principles of commerce, banking operations, mercantile law, and management.'),
  ('ECO', 'Economics & Mathematics', 'Economics, business mathematics, and applied statistics.'),
  ('IT', 'Computer Science & IT', 'Computer science, business IT, office automation, and practical computing.'),
  ('HUM', 'Languages & Humanities', 'English, Urdu, Islamic Studies, Pakistan Studies, Health & Physical Education, and Library Science.')
on conflict (code) do nothing;

insert into public.programs (code, title, department_id, duration_years, affiliation, shift)
values
  ('D.Com', 'Diploma in Commerce', (select id from public.departments where code = 'COM'), 2, 'PBTE Lahore', '1st Shift'),
  ('I.Com', 'I.Com (Commerce)', (select id from public.departments where code = 'COM'), 2, 'BISE Sargodha (Confirm)', '1st Shift'),
  ('ICS', 'ICS (General Science)', (select id from public.departments where code = 'IT'), 2, 'BISE Sargodha (Confirm)', '1st Shift'),
  ('ADP', 'Associate Degree Program (Commerce)', (select id from public.departments where code = 'ACC'), 2, 'University of the Punjab (Historic / Confirm)', '1st Shift'),
  ('FA-IT', 'FA-IT', (select id from public.departments where code = 'HUM'), null, 'BISE Sargodha (Confirm)', '1st Shift'),
  ('DIT', 'DIT (Diploma in Information Technology)', (select id from public.departments where code = 'IT'), null, 'PBTE Lahore (Confirm)', '1st Shift')
on conflict (code) do nothing;

insert into public.program_combinations (program_id, shift, subject_combination, duration_label)
values
  ((select id from public.programs where code = 'D.Com'), '1st Shift', 'Accounting and Finance', '2 Years'),
  ((select id from public.programs where code = 'D.Com'), '1st Shift', 'English Shorthand', '2 Years'),
  ((select id from public.programs where code = 'I.Com'), '1st Shift', 'Business Information Technology, Business Mathematics and Statistics, Principles of Banking, Principles of Commerce, Financial Accounting', '2 Years'),
  ((select id from public.programs where code = 'ICS'), '1st Shift', 'Mathematics, Computer Science, Economics', '2 Years'),
  ((select id from public.programs where code = 'ICS'), '1st Shift', 'Physics, Mathematics, Computer Science', '2 Years'),
  ((select id from public.programs where code = 'ADP'), '1st Shift', 'Commerce', '2 Years'),
  ((select id from public.programs where code = 'FA-IT'), '1st Shift', 'Computer Science, Health and Physical Education, Library Science', null),
  ((select id from public.programs where code = 'DIT'), '1st Shift', 'Physics, Mathematics, Computer Science', null),
  ((select id from public.programs where code = 'DIT'), '1st Shift', 'Mathematics, Computer Science, Economics', null)
on conflict (program_id, shift, subject_combination) do nothing;

-- -----------------------------------------------------------------------------
-- 3. STUDENTS
-- -----------------------------------------------------------------------------
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  registration_no text not null unique,
  full_name text not null,
  father_name text not null,
  date_of_birth date not null,
  gender text not null check (gender in ('Male', 'Female', 'Other')),
  contact_number text not null,
  address text not null,
  department_id uuid references public.departments(id) on delete set null,
  program_id uuid references public.programs(id) on delete set null,
  class_name text not null,
  section text not null default 'A',
  academic_session text not null,
  admission_date date not null default current_date,
  enrollment_status text not null default 'Active' check (enrollment_status in ('Active', 'Graduated', 'Transferred', 'Inactive')),
  photo_url text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_students_program on public.students(program_id);
create index if not exists idx_students_department on public.students(department_id);
create index if not exists idx_students_session on public.students(academic_session);
create index if not exists idx_students_status on public.students(enrollment_status);
create index if not exists idx_students_regno on public.students(registration_no);

drop trigger if exists trg_students_updated_at on public.students;
create trigger trg_students_updated_at before update on public.students
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 4. TEACHERS & STAFF
-- -----------------------------------------------------------------------------
create table if not exists public.teachers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  employee_id text not null unique,
  full_name text not null,
  designation text not null,
  department_id uuid references public.departments(id) on delete set null,
  subjects text[] not null default '{}',
  assigned_classes text[] not null default '{}',
  contact_number text not null,
  email text,
  joining_date date,
  employment_status text not null default 'Active' check (employment_status in ('Active', 'On Leave', 'Transferred', 'Retired')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_teachers_department on public.teachers(department_id);
create index if not exists idx_teachers_status on public.teachers(employment_status);

drop trigger if exists trg_teachers_updated_at on public.teachers;
create trigger trg_teachers_updated_at before update on public.teachers
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 5. ADMISSIONS
-- -----------------------------------------------------------------------------
create table if not exists public.admissions (
  id uuid primary key default gen_random_uuid(),
  application_no text not null unique,
  applicant_name text not null,
  father_name text not null,
  contact_number text not null,
  program_id uuid references public.programs(id) on delete set null,
  academic_session text not null,
  previous_qualification text not null,
  obtained_marks numeric(7,2),
  total_marks numeric(7,2),
  status text not null default 'Pending' check (status in ('Pending', 'Under Review', 'Approved', 'Rejected', 'Enrolled')),
  documents_urls text[] not null default '{}',
  remarks text,
  student_id uuid references public.students(id) on delete set null,
  reviewed_by uuid references public.profiles(id) on delete set null,
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_admissions_status on public.admissions(status);
create index if not exists idx_admissions_program on public.admissions(program_id);

drop trigger if exists trg_admissions_updated_at on public.admissions;
create trigger trg_admissions_updated_at before update on public.admissions
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 6. SUBJECTS & TIMETABLE
-- -----------------------------------------------------------------------------
create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title text not null,
  program_id uuid references public.programs(id) on delete cascade,
  class_name text not null,
  max_marks integer not null default 100 check (max_marks > 0),
  passing_marks integer not null default 40 check (passing_marks >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.timetable (
  id uuid primary key default gen_random_uuid(),
  day_of_week text not null check (day_of_week in ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday')),
  start_time time not null,
  end_time time not null,
  class_name text not null,
  section text not null default 'A',
  subject_id uuid references public.subjects(id) on delete set null,
  teacher_id uuid references public.teachers(id) on delete set null,
  room text not null,
  academic_session text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_timetable_class on public.timetable(class_name, section, day_of_week);

-- -----------------------------------------------------------------------------
-- 7. ATTENDANCE (STUDENTS & STAFF)
-- -----------------------------------------------------------------------------
create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  class_name text not null,
  section text not null default 'A',
  attendance_date date not null,
  status text not null check (status in ('Present', 'Absent', 'Leave')),
  remarks text,
  marked_by uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, attendance_date)
);

create index if not exists idx_attendance_date_class on public.attendance(attendance_date, class_name, section);

drop trigger if exists trg_attendance_updated_at on public.attendance;
create trigger trg_attendance_updated_at before update on public.attendance
  for each row execute function public.handle_updated_at();

create table if not exists public.staff_attendance (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.teachers(id) on delete cascade,
  attendance_date date not null,
  status text not null check (status in ('Present', 'Absent', 'Leave')),
  remarks text,
  marked_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (teacher_id, attendance_date)
);

-- -----------------------------------------------------------------------------
-- 8. EXAMINATIONS & EXAMINATION RESULTS (MARKS)
-- -----------------------------------------------------------------------------
create table if not exists public.examinations (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  program_id uuid references public.programs(id) on delete set null,
  class_name text not null,
  academic_session text not null,
  exam_date date not null,
  grading_rules jsonb not null default '[
    {"grade":"A+","minPct":80},
    {"grade":"A","minPct":70},
    {"grade":"B","minPct":60},
    {"grade":"C","minPct":50},
    {"grade":"D","minPct":40},
    {"grade":"F","minPct":0}
  ]'::jsonb,
  status text not null default 'Scheduled' check (status in ('Scheduled', 'Ongoing', 'Completed', 'Published')),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_examinations_updated_at on public.examinations;
create trigger trg_examinations_updated_at before update on public.examinations
  for each row execute function public.handle_updated_at();

create table if not exists public.marks (
  id uuid primary key default gen_random_uuid(),
  examination_id uuid not null references public.examinations(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  obtained_marks numeric(6,2) not null check (obtained_marks >= 0),
  max_marks numeric(6,2) not null check (max_marks > 0),
  remarks text,
  entered_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (examination_id, student_id, subject_id)
);

create index if not exists idx_marks_exam_student on public.marks(examination_id, student_id);

drop trigger if exists trg_marks_updated_at on public.marks;
create trigger trg_marks_updated_at before update on public.marks
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 9. FEE MANAGEMENT (FINANCIAL ISOLATION)
-- -----------------------------------------------------------------------------
create table if not exists public.fee_accounts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  academic_session text not null,
  fee_category text not null,
  billing_period text not null,
  total_amount numeric(10,2) not null check (total_amount >= 0),
  concession_amount numeric(10,2) not null default 0 check (concession_amount >= 0),
  concession_reason text,
  concession_approved_by uuid references public.profiles(id) on delete set null,
  paid_amount numeric(10,2) not null default 0 check (paid_amount >= 0),
  due_date date not null,
  status text not null default 'Pending' check (status in ('Pending', 'Partial', 'Paid', 'Overdue')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_fee_accounts_student on public.fee_accounts(student_id);
create index if not exists idx_fee_accounts_status on public.fee_accounts(status);

drop trigger if exists trg_fee_accounts_updated_at on public.fee_accounts;
create trigger trg_fee_accounts_updated_at before update on public.fee_accounts
  for each row execute function public.handle_updated_at();

create table if not exists public.fee_payments (
  id uuid primary key default gen_random_uuid(),
  receipt_no text not null unique,
  fee_account_id uuid not null references public.fee_accounts(id) on delete restrict,
  student_id uuid not null references public.students(id) on delete restrict,
  amount_paid numeric(10,2) not null check (amount_paid > 0),
  payment_method text not null check (payment_method in ('Cash', 'Bank Challan', 'Online Transfer')),
  challan_no text,
  payment_date date not null default current_date,
  collected_by uuid references public.profiles(id) on delete set null,
  remarks text,
  created_at timestamptz not null default now()
);

create index if not exists idx_fee_payments_date on public.fee_payments(payment_date);

-- -----------------------------------------------------------------------------
-- 10. NOTICES & ANNOUNCEMENTS, COLLEGE EVENTS, DOCUMENTS & GALLERY
-- -----------------------------------------------------------------------------
create table if not exists public.notices (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in ('Admissions', 'Examinations', 'Events', 'Official Notice')),
  content text not null,
  attachment_url text,
  status text not null default 'Draft' check (status in ('Draft', 'Scheduled', 'Published', 'Archived')),
  publish_at timestamptz,
  published_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_notices_status_publish on public.notices(status, publish_at);

drop trigger if exists trg_notices_updated_at on public.notices;
create trigger trg_notices_updated_at before update on public.notices
  for each row execute function public.handle_updated_at();

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  file_url text not null,
  file_type text,
  student_id uuid references public.students(id) on delete cascade,
  visibility text not null default 'staff' check (visibility in ('public', 'staff', 'restricted')),
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  event_date date not null,
  venue text not null,
  description text not null,
  category text not null default 'Academic',
  is_published boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  image_url text not null,
  caption text,
  is_published boolean not null default true,
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 11. LIBRARY MANAGEMENT
-- -----------------------------------------------------------------------------
create table if not exists public.library_books (
  id uuid primary key default gen_random_uuid(),
  accession_no text not null unique,
  title text not null,
  author text not null,
  category text not null,
  isbn text,
  total_copies integer not null default 1 check (total_copies >= 0),
  available_copies integer not null default 1 check (available_copies >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.library_transactions (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.library_books(id) on delete restrict,
  student_id uuid references public.students(id) on delete set null,
  teacher_id uuid references public.teachers(id) on delete set null,
  borrower_name text not null,
  issue_date date not null default current_date,
  due_date date not null,
  return_date date,
  status text not null default 'Issued' check (status in ('Issued', 'Returned', 'Overdue')),
  processed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 12. AUDIT LOGS (APPEND-ONLY)
-- -----------------------------------------------------------------------------
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  actor_email text,
  actor_role text,
  action text not null,
  entity_type text not null,
  entity_id text,
  details jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_created on public.audit_logs(created_at desc);

-- =============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================================================
alter table public.roles enable row level security;
alter table public.profiles enable row level security;
alter table public.departments enable row level security;
alter table public.programs enable row level security;
alter table public.program_combinations enable row level security;
alter table public.students enable row level security;
alter table public.teachers enable row level security;
alter table public.admissions enable row level security;
alter table public.subjects enable row level security;
alter table public.timetable enable row level security;
alter table public.attendance enable row level security;
alter table public.staff_attendance enable row level security;
alter table public.examinations enable row level security;
alter table public.marks enable row level security;
alter table public.fee_accounts enable row level security;
alter table public.fee_payments enable row level security;
alter table public.notices enable row level security;
alter table public.documents enable row level security;
alter table public.events enable row level security;
alter table public.gallery_items enable row level security;
alter table public.library_books enable row level security;
alter table public.library_transactions enable row level security;
alter table public.audit_logs enable row level security;

-- Drop existing policies before recreating (keeps migration idempotent)
drop policy if exists "Public read published notices" on public.notices;
drop policy if exists "Public read published events" on public.events;
drop policy if exists "Public read published gallery" on public.gallery_items;
drop policy if exists "Public read active programs" on public.programs;
drop policy if exists "Public read program combinations" on public.program_combinations;
drop policy if exists "Public read departments" on public.departments;
drop policy if exists "Staff read roles" on public.roles;
drop policy if exists "Read own profile or admin" on public.profiles;
drop policy if exists "Super admin manages profiles" on public.profiles;
drop policy if exists "Authorized staff read students" on public.students;
drop policy if exists "Admin writes students" on public.students;
drop policy if exists "Staff read teachers" on public.teachers;
drop policy if exists "Admin manages teachers" on public.teachers;
drop policy if exists "Admissions access" on public.admissions;
drop policy if exists "Attendance read" on public.attendance;
drop policy if exists "Attendance write" on public.attendance;
drop policy if exists "Attendance update" on public.attendance;
drop policy if exists "Staff attendance access" on public.staff_attendance;
drop policy if exists "Exams read" on public.examinations;
drop policy if exists "Exams manage" on public.examinations;
drop policy if exists "Marks read" on public.marks;
drop policy if exists "Marks write" on public.marks;
drop policy if exists "Marks update" on public.marks;
drop policy if exists "Fee accounts access" on public.fee_accounts;
drop policy if exists "Fee payments access" on public.fee_payments;
drop policy if exists "Manage notices" on public.notices;
drop policy if exists "Manage events" on public.events;
drop policy if exists "Manage gallery" on public.gallery_items;
drop policy if exists "Manage departments" on public.departments;
drop policy if exists "Manage programs" on public.programs;
drop policy if exists "Manage program combinations" on public.program_combinations;
drop policy if exists "Subjects access" on public.subjects;
drop policy if exists "Teachers read subjects" on public.subjects;
drop policy if exists "Timetable read" on public.timetable;
drop policy if exists "Timetable manage" on public.timetable;
drop policy if exists "Library read" on public.library_books;
drop policy if exists "Library manage" on public.library_books;
drop policy if exists "Library tx manage" on public.library_transactions;
drop policy if exists "Documents access" on public.documents;
drop policy if exists "Insert audit logs" on public.audit_logs;
drop policy if exists "Read audit logs" on public.audit_logs;

-- Public read access ONLY for published/non-sensitive catalog content
create policy "Public read published notices" on public.notices
  for select using (status = 'Published' and (publish_at is null or publish_at <= now()));

create policy "Public read published events" on public.events
  for select using (is_published = true);

create policy "Public read published gallery" on public.gallery_items
  for select using (is_published = true);

create policy "Public read active programs" on public.programs
  for select using (is_active = true);

create policy "Public read program combinations" on public.program_combinations
  for select using (true);

create policy "Public read departments" on public.departments
  for select using (true);

-- Roles & Profiles
create policy "Staff read roles" on public.roles for select to authenticated
  using (public.current_user_role() is not null);
create policy "Read own profile or admin" on public.profiles for select to authenticated
  using (id = auth.uid() or public.has_any_role(array['super_admin', 'principal']));
create policy "Super admin manages profiles" on public.profiles for all to authenticated
  using (public.has_any_role(array['super_admin']))
  with check (public.has_any_role(array['super_admin']));

-- Departments, Programs & Combinations management
create policy "Manage departments" on public.departments for all to authenticated
  using (public.has_any_role(array['super_admin', 'principal']))
  with check (public.has_any_role(array['super_admin', 'principal']));
create policy "Manage programs" on public.programs for all to authenticated
  using (public.has_any_role(array['super_admin', 'principal']))
  with check (public.has_any_role(array['super_admin', 'principal']));
create policy "Manage program combinations" on public.program_combinations for all to authenticated
  using (public.has_any_role(array['super_admin', 'principal']))
  with check (public.has_any_role(array['super_admin', 'principal']));

-- Students
create policy "Authorized staff read students" on public.students for select to authenticated
  using (public.has_any_role(array['super_admin', 'principal', 'admin_officer', 'teacher', 'accounts_officer', 'examination_officer']));
create policy "Admin writes students" on public.students for all to authenticated
  using (public.has_any_role(array['super_admin', 'principal', 'admin_officer']))
  with check (public.has_any_role(array['super_admin', 'principal', 'admin_officer']));

-- Teachers
create policy "Staff read teachers" on public.teachers for select to authenticated
  using (public.has_any_role(array['super_admin', 'principal', 'admin_officer', 'teacher', 'examination_officer']));
create policy "Admin manages teachers" on public.teachers for all to authenticated
  using (public.has_any_role(array['super_admin', 'principal', 'admin_officer']))
  with check (public.has_any_role(array['super_admin', 'principal', 'admin_officer']));

-- Admissions
create policy "Admissions access" on public.admissions for all to authenticated
  using (public.has_any_role(array['super_admin', 'principal', 'admin_officer']))
  with check (public.has_any_role(array['super_admin', 'principal', 'admin_officer']));

-- Attendance
create policy "Attendance read" on public.attendance for select to authenticated
  using (public.has_any_role(array['super_admin', 'principal', 'admin_officer', 'teacher']));
create policy "Attendance write" on public.attendance for insert to authenticated
  with check (public.has_any_role(array['super_admin', 'principal', 'admin_officer', 'teacher']));
create policy "Attendance update" on public.attendance for update to authenticated
  using (public.has_any_role(array['super_admin', 'principal', 'admin_officer', 'teacher']))
  with check (public.has_any_role(array['super_admin', 'principal', 'admin_officer', 'teacher']));

-- Staff Attendance
create policy "Staff attendance access" on public.staff_attendance for all to authenticated
  using (public.has_any_role(array['super_admin', 'principal', 'admin_officer']))
  with check (public.has_any_role(array['super_admin', 'principal', 'admin_officer']));

-- Examinations & Marks (Accounts Officer explicitly excluded from write)
create policy "Exams read" on public.examinations for select to authenticated
  using (public.has_any_role(array['super_admin', 'principal', 'examination_officer', 'teacher', 'admin_officer']));
create policy "Exams manage" on public.examinations for all to authenticated
  using (public.has_any_role(array['super_admin', 'principal', 'examination_officer']))
  with check (public.has_any_role(array['super_admin', 'principal', 'examination_officer']));

create policy "Marks read" on public.marks for select to authenticated
  using (public.has_any_role(array['super_admin', 'principal', 'examination_officer', 'teacher']));
create policy "Marks write" on public.marks for insert to authenticated
  with check (public.has_any_role(array['super_admin', 'principal', 'examination_officer', 'teacher']));
create policy "Marks update" on public.marks for update to authenticated
  using (public.has_any_role(array['super_admin', 'principal', 'examination_officer']))
  with check (public.has_any_role(array['super_admin', 'principal', 'examination_officer']));

-- Fees & Financial Records (Teachers & Website Editors strictly DENIED)
create policy "Fee accounts access" on public.fee_accounts for all to authenticated
  using (public.has_any_role(array['super_admin', 'principal', 'accounts_officer']))
  with check (public.has_any_role(array['super_admin', 'principal', 'accounts_officer']));

create policy "Fee payments access" on public.fee_payments for all to authenticated
  using (public.has_any_role(array['super_admin', 'principal', 'accounts_officer']))
  with check (public.has_any_role(array['super_admin', 'principal', 'accounts_officer']));

-- Notices, Events, Gallery
create policy "Manage notices" on public.notices for all to authenticated
  using (public.has_any_role(array['super_admin', 'principal', 'admin_officer', 'website_editor', 'examination_officer']))
  with check (public.has_any_role(array['super_admin', 'principal', 'admin_officer', 'website_editor', 'examination_officer']));

create policy "Manage events" on public.events for all to authenticated
  using (public.has_any_role(array['super_admin', 'principal', 'admin_officer', 'website_editor']))
  with check (public.has_any_role(array['super_admin', 'principal', 'admin_officer', 'website_editor']));

create policy "Manage gallery" on public.gallery_items for all to authenticated
  using (public.has_any_role(array['super_admin', 'principal', 'website_editor']))
  with check (public.has_any_role(array['super_admin', 'principal', 'website_editor']));

-- Subjects, Timetable, Library, Documents
create policy "Subjects access" on public.subjects for all to authenticated
  using (public.has_any_role(array['super_admin', 'principal', 'examination_officer', 'admin_officer']))
  with check (public.has_any_role(array['super_admin', 'principal', 'examination_officer', 'admin_officer']));
create policy "Teachers read subjects" on public.subjects for select to authenticated
  using (public.has_any_role(array['teacher']));

create policy "Timetable read" on public.timetable for select to authenticated
  using (public.current_user_role() is not null);
create policy "Timetable manage" on public.timetable for all to authenticated
  using (public.has_any_role(array['super_admin', 'principal', 'admin_officer']))
  with check (public.has_any_role(array['super_admin', 'principal', 'admin_officer']));

create policy "Library read" on public.library_books for select to authenticated
  using (public.current_user_role() is not null);
create policy "Library manage" on public.library_books for all to authenticated
  using (public.has_any_role(array['super_admin', 'principal', 'admin_officer']))
  with check (public.has_any_role(array['super_admin', 'principal', 'admin_officer']));

create policy "Library tx manage" on public.library_transactions for all to authenticated
  using (public.has_any_role(array['super_admin', 'principal', 'admin_officer']))
  with check (public.has_any_role(array['super_admin', 'principal', 'admin_officer']));

create policy "Documents access" on public.documents for all to authenticated
  using (public.has_any_role(array['super_admin', 'principal', 'admin_officer', 'examination_officer', 'website_editor']))
  with check (public.has_any_role(array['super_admin', 'principal', 'admin_officer', 'examination_officer', 'website_editor']));

-- Audit Logs (append-only for active staff matching own uid; readable only by Super Admin & Principal)
create policy "Insert audit logs" on public.audit_logs for insert to authenticated
  with check (actor_id = auth.uid() and public.current_user_role() is not null);
create policy "Read audit logs" on public.audit_logs for select to authenticated
  using (public.has_any_role(array['super_admin', 'principal']));

-- =============================================================================
-- FIRST SUPER ADMIN SETUP (RUN AFTER CREATING USER IN AUTHENTICATION -> USERS)
-- =============================================================================
-- 1. Open Supabase Dashboard -> Authentication -> Users -> Add User (email + password)
-- 2. Uncomment & run the query below with that exact email address:
--
-- insert into public.profiles (id, email, full_name, role_slug, is_active)
-- select id, email, 'Super Admin', 'super_admin', true
-- from auth.users
-- where email = 'aqeel1517352@gmail.com'
-- on conflict (id) do update
--   set role_slug = 'super_admin', is_active = true;
--
-- =============================================================================
-- OPTIONAL STORAGE BUCKETS (Run once if you enable file uploads)
-- =============================================================================
-- insert into storage.buckets (id, name, public) values
--   ('student-photos', 'student-photos', false),
--   ('college-documents', 'college-documents', false),
--   ('public-notices', 'public-notices', true)
-- on conflict (id) do nothing;
