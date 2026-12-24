import React, { useMemo, useState } from 'react';
import { Download, Eye, Plus, Printer, Search, X } from 'lucide-react';
import { useCms } from '../CmsContext';
import { exportTableToPdf, exportToExcel } from '../exportUtils';
import { canManageStudents } from '../permissions';
import { StudentRecord } from '../types';

export function StudentsView() {
  const { students, programs, departments, currentUser, addStudent, updateStudent } = useCms();
  const canEdit = canManageStudents(currentUser?.role ?? 'teacher');

  const [query, setQuery] = useState('');
  const [programFilter, setProgramFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<StudentRecord | null>(null);

  const [form, setForm] = useState({
    registrationNo: '',
    fullName: '',
    fatherName: '',
    dateOfBirth: '2006-01-01',
    gender: 'Male' as StudentRecord['gender'],
    contactNumber: '',
    address: '',
    department: departments[1]?.name ?? 'Commerce & Management',
    program: programs[0]?.code ?? 'D.Com',
    className: 'D.Com Part I',
    section: 'A',
    academicSession: '2026-2028',
    admissionDate: new Date().toISOString().slice(0, 10),
    enrollmentStatus: 'Active' as StudentRecord['enrollmentStatus'],
    photoUrl: '',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      if (programFilter !== 'All' && s.program !== programFilter) return false;
      if (statusFilter !== 'All' && s.enrollmentStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        s.fullName.toLowerCase().includes(q) ||
        s.registrationNo.toLowerCase().includes(q) ||
        s.fatherName.toLowerCase().includes(q) ||
        s.contactNumber.includes(q)
      );
    });
  }, [students, query, programFilter, statusFilter]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.fatherName.trim()) return;
    const regNo =
      form.registrationNo.trim() ||
      `GACC-${new Date().getFullYear()}-${String(students.length + 1).padStart(4, '0')}`;
    await addStudent({ ...form, registrationNo: regNo });
    setShowForm(false);
    setForm((prev) => ({
      ...prev,
      registrationNo: '',
      fullName: '',
      fatherName: '',
      contactNumber: '',
      address: '',
      photoUrl: '',
    }));
  };

  const handleExportExcel = () => {
    exportToExcel(
      'GACC_Students_List',
      'Students',
      filtered.map((s) => ({
        RegNo: s.registrationNo,
        Name: s.fullName,
        FatherName: s.fatherName,
        Program: s.program,
        Class: `${s.className}-${s.section}`,
        Session: s.academicSession,
        Contact: s.contactNumber,
        Status: s.enrollmentStatus,
        AdmissionDate: s.admissionDate,
      }))
    );
  };

  const handleExportPdf = () => {
    exportTableToPdf(
      'Student Registration Directory',
      `Total Shown: ${filtered.length}`,
      ['Reg No', 'Full Name', 'Father Name', 'Program', 'Class', 'Session', 'Status'],
      filtered.map((s) => [
        s.registrationNo,
        s.fullName,
        s.fatherName,
        s.program,
        `${s.className}-${s.section}`,
        s.academicSession,
        s.enrollmentStatus,
      ]),
      'GACC_Students_Report'
    );
  };

  const inputClass =
    'w-full border border-[#0B1830]/18 px-3 py-2 text-sm rounded-sm bg-white focus:border-[#D4AF37] focus:outline-none';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[240px]">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-[#0B1830]/45 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, reg no, phone…"
              className="w-full border border-[#0B1830]/18 bg-white pl-9 pr-3 py-2 text-sm rounded-sm focus:border-[#D4AF37] focus:outline-none"
            />
          </div>
          <select value={programFilter} onChange={(e) => setProgramFilter(e.target.value)} className="border border-[#0B1830]/18 bg-white px-3 py-2 text-sm rounded-sm">
            <option value="All">All Programs</option>
            {programs.map((p) => (
              <option key={p.id} value={p.code}>{p.code}</option>
            ))}
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="border border-[#0B1830]/18 bg-white px-3 py-2 text-sm rounded-sm">
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Graduated">Graduated</option>
            <option value="Transferred">Transferred</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={handleExportExcel} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white border border-[#0B1830]/18 hover:border-[#D4AF37] rounded-sm cursor-pointer">
            <Download className="w-3.5 h-3.5" /> Excel
          </button>
          <button type="button" onClick={handleExportPdf} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white border border-[#0B1830]/18 hover:border-[#D4AF37] rounded-sm cursor-pointer">
            <Printer className="w-3.5 h-3.5" /> PDF
          </button>
          {canEdit && (
            <button type="button" onClick={() => setShowForm((v) => !v)} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0B1830] text-white hover:bg-[#153E75] rounded-sm cursor-pointer">
              <Plus className="w-3.5 h-3.5" /> Register Student
            </button>
          )}
        </div>
      </div>

      {showForm && canEdit && (
        <form onSubmit={handleCreate} className="bg-white border border-[#0B1830]/12 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg">Register New Student</h3>
            <button type="button" onClick={() => setShowForm(false)} className="p-1 text-[#0B1830]/60 cursor-pointer"><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <input className={inputClass} placeholder="Reg No (auto if blank)" value={form.registrationNo} onChange={(e) => setForm({ ...form, registrationNo: e.target.value })} />
            <input className={inputClass} required placeholder="Full Name *" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            <input className={inputClass} required placeholder="Father's Name *" value={form.fatherName} onChange={(e) => setForm({ ...form, fatherName: e.target.value })} />
            <input className={inputClass} type="date" value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} />
            <select className={inputClass} value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as StudentRecord['gender'] })}>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
            <input className={inputClass} required placeholder="Contact Number *" value={form.contactNumber} onChange={(e) => setForm({ ...form, contactNumber: e.target.value })} />
            <select className={inputClass} value={form.program} onChange={(e) => setForm({ ...form, program: e.target.value })}>
              {programs.map((p) => <option key={p.id} value={p.code}>{p.code}</option>)}
            </select>
            <input className={inputClass} placeholder="Class Name" value={form.className} onChange={(e) => setForm({ ...form, className: e.target.value })} />
            <input className={inputClass} placeholder="Section" value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })} />
            <input className={inputClass} placeholder="Session (e.g. 2026-2028)" value={form.academicSession} onChange={(e) => setForm({ ...form, academicSession: e.target.value })} />
            <input className={inputClass} type="date" value={form.admissionDate} onChange={(e) => setForm({ ...form, admissionDate: e.target.value })} />
            <select className={inputClass} value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
              {departments.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
            </select>
            <input className={`${inputClass} sm:col-span-2`} placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            <input className={`${inputClass} sm:col-span-2`} placeholder="Photo URL (optional / Supabase Storage)" value={form.photoUrl} onChange={(e) => setForm({ ...form, photoUrl: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-xs border border-[#0B1830]/20 rounded-sm cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2 text-xs font-semibold bg-[#D4AF37] text-[#0B1830] rounded-sm cursor-pointer">Save Student</button>
          </div>
        </form>
      )}

      {/* Table */}
      <div className="bg-white border border-[#0B1830]/10 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F5F7FA] border-b border-[#0B1830]/10 text-xs text-[#0B1830]/70">
            <tr>
              <th className="py-3 px-4 font-medium">Reg No</th>
              <th className="py-3 px-4 font-medium">Student Name</th>
              <th className="py-3 px-4 font-medium">Father Name</th>
              <th className="py-3 px-4 font-medium">Program / Class</th>
              <th className="py-3 px-4 font-medium">Session</th>
              <th className="py-3 px-4 font-medium">Status</th>
              <th className="py-3 px-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0B1830]/8">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 px-4 text-center text-sm text-[#0B1830]/55">
                  No students registered yet. Click <strong>Register Student</strong> to add records.
                </td>
              </tr>
            ) : (
              filtered.map((s) => (
                <tr key={s.id} className="hover:bg-[#F5F7FA]/70">
                  <td className="py-3 px-4 font-mono text-xs tabular-nums">{s.registrationNo}</td>
                  <td className="py-3 px-4 font-medium">{s.fullName}</td>
                  <td className="py-3 px-4 text-[#0B1830]/75">{s.fatherName}</td>
                  <td className="py-3 px-4">{s.program} · {s.className}-{s.section}</td>
                  <td className="py-3 px-4 font-mono text-xs">{s.academicSession}</td>
                  <td className="py-3 px-4">
                    {canEdit ? (
                      <select
                        value={s.enrollmentStatus}
                        onChange={(e) => void updateStudent(s.id, { enrollmentStatus: e.target.value as StudentRecord['enrollmentStatus'] })}
                        className="text-xs border border-[#0B1830]/15 px-2 py-1 rounded-sm bg-white"
                      >
                        <option value="Active">Active</option>
                        <option value="Graduated">Graduated</option>
                        <option value="Transferred">Transferred</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    ) : (
                      <span className="text-xs font-medium">{s.enrollmentStatus}</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button type="button" onClick={() => setSelectedStudent(s)} className="inline-flex items-center gap-1 text-xs text-[#153E75] hover:underline cursor-pointer">
                      <Eye className="w-3.5 h-3.5" /> Profile
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Profile Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 bg-[#0B1830]/70 flex items-center justify-center p-4" onClick={() => setSelectedStudent(null)}>
          <div className="bg-white max-w-lg w-full p-6 sm:p-8 border border-[#0B1830]/15 shadow-xl space-y-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between border-b border-[#0B1830]/10 pb-4">
              <div>
                <p className="font-mono text-xs text-[#153E75]">{selectedStudent.registrationNo}</p>
                <h3 className="font-serif text-2xl mt-1">{selectedStudent.fullName}</h3>
                <p className="text-xs text-[#0B1830]/60">S/D of {selectedStudent.fatherName}</p>
              </div>
              <button type="button" onClick={() => setSelectedStudent(null)} className="p-1 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-xs sm:text-sm">
              <div><dt className="text-[#0B1830]/55">Program</dt><dd className="font-medium">{selectedStudent.program}</dd></div>
              <div><dt className="text-[#0B1830]/55">Class / Section</dt><dd className="font-medium">{selectedStudent.className}-{selectedStudent.section}</dd></div>
              <div><dt className="text-[#0B1830]/55">Session</dt><dd className="font-medium">{selectedStudent.academicSession}</dd></div>
              <div><dt className="text-[#0B1830]/55">Status</dt><dd className="font-medium">{selectedStudent.enrollmentStatus}</dd></div>
              <div><dt className="text-[#0B1830]/55">Date of Birth</dt><dd className="font-medium">{selectedStudent.dateOfBirth}</dd></div>
              <div><dt className="text-[#0B1830]/55">Admission Date</dt><dd className="font-medium">{selectedStudent.admissionDate}</dd></div>
              <div><dt className="text-[#0B1830]/55">Contact</dt><dd className="font-medium tabular-nums">{selectedStudent.contactNumber}</dd></div>
              <div><dt className="text-[#0B1830]/55">Department</dt><dd className="font-medium">{selectedStudent.department}</dd></div>
              <div className="col-span-2"><dt className="text-[#0B1830]/55">Address</dt><dd className="font-medium">{selectedStudent.address || 'Not provided'}</dd></div>
            </dl>
            <div className="pt-4 border-t border-[#0B1830]/10 flex justify-end gap-2">
              <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs bg-[#0B1830] text-white rounded-sm cursor-pointer">
                <Printer className="w-3.5 h-3.5" /> Print Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
