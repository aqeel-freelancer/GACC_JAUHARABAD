import React, { useState } from 'react';
import jsPDF from 'jspdf';
import { BookOpen, Download, FileText, Plus, Printer, Trash2 } from 'lucide-react';
import { COLLEGE_INFO } from '../../data/collegeData';
import { useCms } from '../CmsContext';
import { exportTableToPdf, exportToExcel } from '../exportUtils';
import { ROLE_LABELS, canAccessModule } from '../permissions';
import { TimetableRecord, UserRole } from '../types';

const inputClass =
  'w-full border border-[#0B1830]/18 px-3 py-2 text-sm rounded-sm bg-white focus:border-[#D4AF37] focus:outline-none';

export function TimetableView() {
  const { timetable, addTimetableEntry, deleteTimetableEntry } = useCms();
  const [form, setForm] = useState({
    dayOfWeek: 'Monday' as TimetableRecord['dayOfWeek'],
    startTime: '08:30',
    endTime: '09:15',
    className: 'D.Com Part I',
    section: 'A',
    subjectTitle: '',
    teacherName: '',
    room: 'Room 1',
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.subjectTitle.trim()) return;
    await addTimetableEntry(form);
    setForm({ ...form, subjectTitle: '', teacherName: '' });
  };

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="bg-white border border-[#0B1830]/10 p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <select className={inputClass} value={form.dayOfWeek} onChange={(e) => setForm({ ...form, dayOfWeek: e.target.value as TimetableRecord['dayOfWeek'] })}>
          {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <input className={inputClass} type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
        <input className={inputClass} type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
        <input className={inputClass} placeholder="Class (e.g. D.Com Part I)" value={form.className} onChange={(e) => setForm({ ...form, className: e.target.value })} />
        <input className={inputClass} required placeholder="Subject *" value={form.subjectTitle} onChange={(e) => setForm({ ...form, subjectTitle: e.target.value })} />
        <input className={inputClass} placeholder="Teacher Name" value={form.teacherName} onChange={(e) => setForm({ ...form, teacherName: e.target.value })} />
        <input className={inputClass} placeholder="Room" value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} />
        <button type="submit" className="px-4 py-2 text-xs font-semibold bg-[#0B1830] text-white rounded-sm cursor-pointer inline-flex items-center justify-center gap-1.5">
          <Plus className="w-3.5 h-3.5" /> Add Slot
        </button>
      </form>

      <div className="bg-white border border-[#0B1830]/10 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F5F7FA] border-b border-[#0B1830]/10 text-xs text-[#0B1830]/70">
            <tr><th className="py-3 px-4">Day</th><th className="py-3 px-4">Time</th><th className="py-3 px-4">Class</th><th className="py-3 px-4">Subject</th><th className="py-3 px-4">Room</th><th className="py-3 px-4 text-right">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-[#0B1830]/8">
            {timetable.length === 0 ? (
              <tr><td colSpan={6} className="py-10 text-center text-sm text-[#0B1830]/55">No timetable slots scheduled yet.</td></tr>
            ) : (
              timetable.map((t) => (
                <tr key={t.id}>
                  <td className="py-3 px-4 font-medium">{t.dayOfWeek}</td>
                  <td className="py-3 px-4 font-mono text-xs">{t.startTime}–{t.endTime}</td>
                  <td className="py-3 px-4 text-xs">{t.className}-{t.section}</td>
                  <td className="py-3 px-4">{t.subjectTitle} {t.teacherName ? `(${t.teacherName})` : ''}</td>
                  <td className="py-3 px-4 text-xs">{t.room}</td>
                  <td className="py-3 px-4 text-right">
                    <button type="button" onClick={() => void deleteTimetableEntry(t.id)} aria-label="Delete slot" className="text-red-600 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function LibraryView() {
  const { books, libraryTx, addBook, issueBook, returnBook } = useCms();
  const [bookForm, setBookForm] = useState({ accessionNo: '', title: '', author: '', category: 'Commerce', totalCopies: '1' });
  const [issueForm, setIssueForm] = useState({ bookId: '', borrowerName: '', dueDate: new Date().toISOString().slice(0, 10) });

  const submitBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookForm.title.trim()) return;
    const qty = Math.max(1, Number(bookForm.totalCopies) || 1);
    await addBook({
      accessionNo: bookForm.accessionNo.trim() || `LIB-${String(books.length + 1).padStart(4, '0')}`,
      title: bookForm.title.trim(),
      author: bookForm.author.trim() || 'Unknown',
      category: bookForm.category,
      totalCopies: qty,
      availableCopies: qty,
    });
    setBookForm({ accessionNo: '', title: '', author: '', category: 'Commerce', totalCopies: '1' });
  };

  const submitIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueForm.bookId || !issueForm.borrowerName.trim()) return;
    await issueBook(issueForm.bookId, issueForm.borrowerName.trim(), issueForm.dueDate);
    setIssueForm({ ...issueForm, borrowerName: '' });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={submitBook} className="bg-white border border-[#0B1830]/10 p-6 space-y-3">
          <h3 className="font-serif text-lg flex items-center gap-2"><BookOpen className="w-4 h-4 text-[#D4AF37]" /> Add Catalog Book</h3>
          <div className="grid grid-cols-2 gap-3">
            <input className={inputClass} placeholder="Accession No" value={bookForm.accessionNo} onChange={(e) => setBookForm({ ...bookForm, accessionNo: e.target.value })} />
            <input className={inputClass} required placeholder="Book Title *" value={bookForm.title} onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })} />
            <input className={inputClass} placeholder="Author" value={bookForm.author} onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })} />
            <input className={inputClass} type="number" min="1" placeholder="Copies" value={bookForm.totalCopies} onChange={(e) => setBookForm({ ...bookForm, totalCopies: e.target.value })} />
          </div>
          <button type="submit" className="px-4 py-2 text-xs font-semibold bg-[#0B1830] text-white rounded-sm cursor-pointer">Add Book</button>
        </form>

        <form onSubmit={submitIssue} className="bg-white border border-[#0B1830]/10 p-6 space-y-3">
          <h3 className="font-serif text-lg">Issue Book</h3>
          <div className="grid grid-cols-1 gap-3">
            <select required className={inputClass} value={issueForm.bookId} onChange={(e) => setIssueForm({ ...issueForm, bookId: e.target.value })}>
              <option value="">Select available book…</option>
              {books.filter((b) => b.availableCopies > 0).map((b) => (
                <option key={b.id} value={b.id}>{b.accessionNo} — {b.title} ({b.availableCopies} avail)</option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <input required className={inputClass} placeholder="Borrower Name *" value={issueForm.borrowerName} onChange={(e) => setIssueForm({ ...issueForm, borrowerName: e.target.value })} />
              <input type="date" className={inputClass} value={issueForm.dueDate} onChange={(e) => setIssueForm({ ...issueForm, dueDate: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="px-4 py-2 text-xs font-semibold bg-[#087F5B] text-white rounded-sm cursor-pointer">Issue Copy</button>
        </form>
      </div>

      <div className="bg-white border border-[#0B1830]/10 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F5F7FA] border-b border-[#0B1830]/10 text-xs">
            <tr><th className="py-3 px-4">Book</th><th className="py-3 px-4">Borrower</th><th className="py-3 px-4">Due Date</th><th className="py-3 px-4">Status</th><th className="py-3 px-4 text-right">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-[#0B1830]/8">
            {libraryTx.length === 0 ? (
              <tr><td colSpan={5} className="py-10 text-center text-sm text-[#0B1830]/55">No library transactions yet.</td></tr>
            ) : (
              libraryTx.map((tx) => (
                <tr key={tx.id}>
                  <td className="py-3 px-4 font-medium">{tx.bookTitle}</td>
                  <td className="py-3 px-4">{tx.borrowerName}</td>
                  <td className="py-3 px-4 font-mono text-xs">{tx.dueDate}</td>
                  <td className="py-3 px-4 text-xs font-medium">{tx.status}</td>
                  <td className="py-3 px-4 text-right">
                    {tx.status !== 'Returned' && (
                      <button type="button" onClick={() => void returnBook(tx.id)} className="text-xs text-[#087F5B] font-medium hover:underline cursor-pointer">Mark Returned</button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function EventsView() {
  const { events, addEvent, toggleEventPublished } = useCms();
  const [form, setForm] = useState({ title: '', eventDate: new Date().toISOString().slice(0, 10), venue: 'Main Auditorium', category: 'Academic', description: '' });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    await addEvent({ ...form, isPublished: true });
    setForm({ ...form, title: '', description: '' });
  };

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="bg-white border border-[#0B1830]/10 p-6 space-y-3">
        <h3 className="font-serif text-lg">Create College Event</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input required className={inputClass} placeholder="Event Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input type="date" className={inputClass} value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} />
          <input className={inputClass} placeholder="Venue" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} />
        </div>
        <textarea rows={2} className={inputClass} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button type="submit" className="px-4 py-2 text-xs font-semibold bg-[#0B1830] text-white rounded-sm cursor-pointer">Save Event</button>
      </form>

      <div className="bg-white border border-[#0B1830]/10 divide-y divide-[#0B1830]/10">
        {events.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#0B1830]/55">No events added yet.</p>
        ) : (
          events.map((ev) => (
            <div key={ev.id} className="p-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#087F5B]">{ev.category} · {ev.eventDate} · {ev.venue}</p>
                <p className="font-serif text-lg mt-1">{ev.title}</p>
              </div>
              <button type="button" onClick={() => void toggleEventPublished(ev.id)} className="px-3 py-1.5 text-xs border border-[#0B1830]/20 rounded-sm cursor-pointer">
                {ev.isPublished ? 'Published (Hide)' : 'Hidden (Publish)'}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function DocumentsView() {
  const { documents, addDocument } = useCms();
  const [form, setForm] = useState({ title: '', category: 'Official Circular', fileName: '', visibility: 'staff' as 'public' | 'staff' | 'restricted' });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.fileName.trim()) return;
    await addDocument(form);
    setForm({ title: '', category: 'Official Circular', fileName: '', visibility: 'staff' });
  };

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="bg-white border border-[#0B1830]/10 p-6 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <input required className={inputClass} placeholder="Document Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <input required className={inputClass} placeholder="File Name (e.g. policy.pdf)" value={form.fileName} onChange={(e) => setForm({ ...form, fileName: e.target.value })} />
        <select className={inputClass} value={form.visibility} onChange={(e) => setForm({ ...form, visibility: e.target.value as 'public' | 'staff' | 'restricted' })}>
          <option value="staff">Staff Only</option>
          <option value="public">Public</option>
          <option value="restricted">Restricted</option>
        </select>
        <button type="submit" className="px-4 py-2 text-xs font-semibold bg-[#0B1830] text-white rounded-sm cursor-pointer">Register Document</button>
      </form>

      <div className="bg-white border border-[#0B1830]/10 divide-y divide-[#0B1830]/10">
        {documents.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#0B1830]/55">No documents vaulted yet.</p>
        ) : (
          documents.map((d) => (
            <div key={d.id} className="p-4 flex items-center justify-between gap-4 text-sm">
              <div className="flex items-center gap-3">
                <FileText className="w-4 h-4 text-[#153E75]" />
                <div>
                  <p className="font-medium">{d.title}</p>
                  <p className="text-xs text-[#0B1830]/55">{d.fileName} · {d.category} · {d.visibility}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function CertificatesView() {
  const { students } = useCms();
  const [studentId, setStudentId] = useState('');
  const [certType, setCertType] = useState<'Character Certificate' | 'Bonafide Certificate' | 'Leaving Certificate'>('Bonafide Certificate');

  const generateCert = () => {
    const stu = students.find((s) => s.id === studentId);
    if (!stu) return;
    const doc = new jsPDF();
    doc.setDrawColor(212, 175, 55);
    doc.setLineWidth(1.2);
    doc.rect(12, 12, 186, 273);
    doc.setTextColor(11, 24, 48);
    doc.setFontSize(16);
    doc.text(COLLEGE_INFO.name, 105, 42, { align: 'center' });
    doc.setFontSize(10);
    doc.text(COLLEGE_INFO.address, 105, 50, { align: 'center' });
    doc.setFontSize(18);
    doc.setTextColor(21, 62, 117);
    doc.text(certType.toUpperCase(), 105, 86, { align: 'center' });
    doc.setTextColor(11, 24, 48);
    doc.setFontSize(12);
    doc.text(
      `This is to certify that ${stu.fullName}, S/D of ${stu.fatherName}, bearing Registration No. ${stu.registrationNo}, is/was a bonafide student of ${stu.program} (${stu.className}-${stu.section}) for academic session ${stu.academicSession}.`,
      26,
      118,
      { maxWidth: 158, lineHeightFactor: 1.7 }
    );
    doc.text(`Issued Date: ${new Date().toLocaleDateString()}`, 26, 225);
    doc.text('Principal Signature: _______________________', 110, 225);
    doc.save(`${certType.replace(/\s+/g, '_')}_${stu.registrationNo}.pdf`);
  };

  return (
    <div className="bg-white border border-[#0B1830]/10 p-8 max-w-2xl space-y-5">
      <h3 className="font-serif text-2xl">Generate Official Student Certificate</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs mb-1.5">Select Student</label>
          <select className={inputClass} value={studentId} onChange={(e) => setStudentId(e.target.value)}>
            <option value="">Choose student…</option>
            {students.map((s) => <option key={s.id} value={s.id}>{s.registrationNo} — {s.fullName}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs mb-1.5">Certificate Type</label>
          <select className={inputClass} value={certType} onChange={(e) => setCertType(e.target.value as typeof certType)}>
            <option value="Bonafide Certificate">Bonafide Certificate</option>
            <option value="Character Certificate">Character Certificate</option>
            <option value="Leaving Certificate">College Leaving Certificate</option>
          </select>
        </div>
      </div>
      <button type="button" disabled={!studentId} onClick={generateCert} className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#0B1830] text-[#D4AF37] rounded-sm cursor-pointer disabled:opacity-40">
        <Printer className="w-4 h-4" /> Download Printable PDF Certificate
      </button>
    </div>
  );
}

export function ReportsView() {
  const { students, admissions, attendance, feeAccounts, feePayments, teachers, marks, auditLogs, currentUser } = useCms();
  const showFinance = canAccessModule(currentUser?.role ?? 'teacher', 'fees');

  const reports = [
    {
      title: 'Student Registration List',
      count: `${students.length} records`,
      excel: () => exportToExcel('GACC_Students', 'Students', students.map((s) => ({ RegNo: s.registrationNo, Name: s.fullName, Program: s.program, Status: s.enrollmentStatus }))),
      pdf: () => exportTableToPdf('Student Registration List', `Count: ${students.length}`, ['Reg No', 'Name', 'Program', 'Status'], students.map((s) => [s.registrationNo, s.fullName, s.program, s.enrollmentStatus]), 'GACC_Students'),
    },
    {
      title: 'Admissions Report',
      count: `${admissions.length} applications`,
      excel: () => exportToExcel('GACC_Admissions', 'Admissions', admissions.map((a) => ({ AppNo: a.applicationNo, Applicant: a.applicantName, Program: a.program, Status: a.status }))),
      pdf: () => exportTableToPdf('Admissions Report', `Count: ${admissions.length}`, ['App No', 'Applicant', 'Program', 'Status'], admissions.map((a) => [a.applicationNo, a.applicantName, a.program, a.status]), 'GACC_Admissions'),
    },
    {
      title: 'Attendance Records',
      count: `${attendance.length} entries`,
      excel: () => exportToExcel('GACC_Attendance', 'Attendance', attendance.map((a) => ({ Date: a.attendanceDate, Student: a.studentName, Status: a.status }))),
      pdf: () => exportTableToPdf('Attendance Report', `Count: ${attendance.length}`, ['Date', 'Student', 'Status'], attendance.map((a) => [a.attendanceDate, a.studentName, a.status]), 'GACC_Attendance'),
    },
    ...(showFinance
      ? [
          {
            title: 'Fee Collection Report',
            count: `${feePayments.length} receipts`,
            excel: () => exportToExcel('GACC_Fee_Collection', 'Payments', feePayments.map((p) => ({ Receipt: p.receiptNo, Date: p.paymentDate, Student: p.studentName, Amount: p.amountPaid }))),
            pdf: () => exportTableToPdf('Fee Collection Report', `Count: ${feePayments.length}`, ['Receipt', 'Date', 'Student', 'Amount PKR'], feePayments.map((p) => [p.receiptNo, p.paymentDate, p.studentName, p.amountPaid]), 'GACC_Fee_Collection'),
          },
          {
            title: 'Outstanding Fees Report',
            count: `${feeAccounts.filter((f) => f.status !== 'Paid').length} open accounts`,
            excel: () => exportToExcel('GACC_Outstanding_Fees', 'Outstanding', feeAccounts.map((f) => ({ RegNo: f.registrationNo, Student: f.studentName, Balance: Math.max(0, f.totalAmount - f.concessionAmount - f.paidAmount) }))),
            pdf: () => exportTableToPdf('Outstanding Fees', 'Open Accounts', ['Reg No', 'Student', 'Balance PKR'], feeAccounts.map((f) => [f.registrationNo, f.studentName, Math.max(0, f.totalAmount - f.concessionAmount - f.paidAmount)]), 'GACC_Outstanding_Fees'),
          },
        ]
      : []),
    {
      title: 'Examination Marks Report',
      count: `${marks.length} entries`,
      excel: () => exportToExcel('GACC_Exam_Marks', 'Marks', marks.map((m) => ({ Student: m.studentName, Subject: m.subjectTitle, Obtained: m.obtainedMarks, Max: m.maxMarks }))),
      pdf: () => exportTableToPdf('Examination Marks', `Entries: ${marks.length}`, ['Student', 'Subject', 'Obtained', 'Max'], marks.map((m) => [m.studentName, m.subjectTitle, m.obtainedMarks, m.maxMarks]), 'GACC_Exam_Marks'),
    },
    {
      title: 'Faculty Directory',
      count: `${teachers.length} profiles`,
      excel: () => exportToExcel('GACC_Faculty', 'Faculty', teachers.map((t) => ({ EmpID: t.employeeId, Name: t.fullName, Department: t.department, Status: t.employmentStatus }))),
      pdf: () => exportTableToPdf('Faculty Directory', `Count: ${teachers.length}`, ['Emp ID', 'Name', 'Department', 'Status'], teachers.map((t) => [t.employeeId, t.fullName, t.department, t.employmentStatus]), 'GACC_Faculty'),
    },
    {
      title: 'Administrative Activity Log',
      count: `${auditLogs.length} events`,
      excel: () => exportToExcel('GACC_Audit_Logs', 'Audit', auditLogs.map((l) => ({ Time: l.createdAt, Role: l.actorRole, Action: l.action, Summary: l.summary }))),
      pdf: () => exportTableToPdf('Administrative Activity Log', `Count: ${auditLogs.length}`, ['Action', 'Role', 'Summary'], auditLogs.map((l) => [l.action, l.actorRole, l.summary]), 'GACC_Audit_Logs'),
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {reports.map((r) => (
        <div key={r.title} className="bg-white border border-[#0B1830]/10 p-6 flex flex-col justify-between gap-4">
          <div>
            <h3 className="font-serif text-lg">{r.title}</h3>
            <p className="text-xs text-[#0B1830]/55 mt-1 tabular-nums">{r.count}</p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={r.excel} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[#0B1830]/20 hover:border-[#D4AF37] rounded-sm cursor-pointer">
              <Download className="w-3.5 h-3.5" /> Excel
            </button>
            <button type="button" onClick={r.pdf} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-[#0B1830] text-white rounded-sm cursor-pointer">
              <Printer className="w-3.5 h-3.5" /> PDF
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export function AuditLogsView() {
  const { auditLogs } = useCms();
  return (
    <div className="bg-white border border-[#0B1830]/10 overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-[#F5F7FA] border-b border-[#0B1830]/10 text-xs">
          <tr><th className="py-3 px-4">Timestamp</th><th className="py-3 px-4">Actor Role</th><th className="py-3 px-4">Action</th><th className="py-3 px-4">Summary</th></tr>
        </thead>
        <tbody className="divide-y divide-[#0B1830]/8 text-xs">
          {auditLogs.length === 0 ? (
            <tr><td colSpan={4} className="py-10 text-center text-sm text-[#0B1830]/55">No actions logged in this session yet.</td></tr>
          ) : (
            auditLogs.map((l) => (
              <tr key={l.id}>
                <td className="py-3 px-4 font-mono whitespace-nowrap">{new Date(l.createdAt).toLocaleString()}</td>
                <td className="py-3 px-4 font-medium">{ROLE_LABELS[l.actorRole]}</td>
                <td className="py-3 px-4 font-mono">{l.action}</td>
                <td className="py-3 px-4">{l.summary}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export function UsersView() {
  const { staffProfiles, currentUser, updateStaffRole, toggleStaffActive } = useCms();
  if (currentUser?.role !== 'super_admin') {
    return <p className="bg-white border border-red-200 p-8 text-sm text-red-700">Only Super Admins can manage user accounts and permissions.</p>;
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-[#0B1830]/70">
        Manage institutional staff accounts, role assignments, and account activation status.
      </p>
      <div className="bg-white border border-[#0B1830]/10 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F5F7FA] border-b border-[#0B1830]/10 text-xs">
            <tr><th className="py-3 px-4">User</th><th className="py-3 px-4">Role</th><th className="py-3 px-4">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-[#0B1830]/8">
            {staffProfiles.map((p) => (
              <tr key={p.id}>
                <td className="py-3 px-4"><p className="font-medium">{p.fullName}</p><p className="text-xs text-[#0B1830]/55">{p.email}</p></td>
                <td className="py-3 px-4">
                  <select value={p.role} onChange={(e) => void updateStaffRole(p.id, e.target.value as UserRole)} className="border border-[#0B1830]/20 px-2.5 py-1 text-xs rounded-sm bg-white">
                    {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
                      <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                    ))}
                  </select>
                </td>
                <td className="py-3 px-4">
                  <button type="button" onClick={() => void toggleStaffActive(p.id)} className="text-xs px-3 py-1 border border-[#0B1830]/20 rounded-sm cursor-pointer">
                    {p.isActive ? 'Active' : 'Suspended'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
