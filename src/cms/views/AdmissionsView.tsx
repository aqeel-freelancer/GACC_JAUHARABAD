import React, { useState } from 'react';
import { Check, Plus, Printer, UserPlus, X } from 'lucide-react';
import { useCms } from '../CmsContext';
import { exportTableToPdf } from '../exportUtils';
import { canManageAdmissions } from '../permissions';
import { AdmissionRecord } from '../types';

export function AdmissionsView() {
  const { admissions, programs, currentUser, addAdmission, updateAdmissionStatus, enrollAdmissionAsStudent } = useCms();
  const canEdit = canManageAdmissions(currentUser?.role ?? 'teacher');

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    applicantName: '',
    fatherName: '',
    contactNumber: '',
    program: programs[0]?.code ?? 'D.Com',
    academicSession: '2026-2028',
    previousQualification: '',
    obtainedMarks: '',
    totalMarks: '',
    documentName: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.applicantName.trim() || !form.fatherName.trim()) return;
    await addAdmission({
      applicationNo: `ADM-${new Date().getFullYear()}-${String(admissions.length + 1).padStart(4, '0')}`,
      applicantName: form.applicantName.trim(),
      fatherName: form.fatherName.trim(),
      contactNumber: form.contactNumber.trim(),
      program: form.program,
      academicSession: form.academicSession,
      previousQualification: form.previousQualification.trim(),
      obtainedMarks: form.obtainedMarks ? Number(form.obtainedMarks) : undefined,
      totalMarks: form.totalMarks ? Number(form.totalMarks) : undefined,
      documentName: form.documentName.trim() || undefined,
      status: 'Pending',
    });
    setShowForm(false);
    setForm({ ...form, applicantName: '', fatherName: '', contactNumber: '', previousQualification: '', obtainedMarks: '', totalMarks: '', documentName: '' });
  };

  const exportAdmissionsPdf = () => {
    exportTableToPdf(
      'Admissions Applications Report',
      `Total Applications: ${admissions.length}`,
      ['App No', 'Applicant', 'Father Name', 'Program', 'Qualification', 'Status'],
      admissions.map((a) => [a.applicationNo, a.applicantName, a.fatherName, a.program, a.previousQualification, a.status]),
      'GACC_Admissions_Report'
    );
  };

  const inputClass = 'w-full border border-[#0B1830]/18 px-3 py-2 text-sm rounded-sm bg-white focus:border-[#D4AF37] focus:outline-none';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#0B1830]/70">
          Review applications, approve or reject candidates, and enroll approved students directly.
        </p>
        <div className="flex items-center gap-2">
          <button type="button" onClick={exportAdmissionsPdf} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white border border-[#0B1830]/18 rounded-sm cursor-pointer">
            <Printer className="w-3.5 h-3.5" /> Export PDF
          </button>
          {canEdit && (
            <button type="button" onClick={() => setShowForm((v) => !v)} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0B1830] text-white rounded-sm cursor-pointer">
              <Plus className="w-3.5 h-3.5" /> New Application
            </button>
          )}
        </div>
      </div>

      {showForm && canEdit && (
        <form onSubmit={handleSubmit} className="bg-white border border-[#0B1830]/12 p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-serif text-lg">Log Admission Application</h3>
            <button type="button" onClick={() => setShowForm(false)} className="cursor-pointer"><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <input className={inputClass} required placeholder="Applicant Name *" value={form.applicantName} onChange={(e) => setForm({ ...form, applicantName: e.target.value })} />
            <input className={inputClass} required placeholder="Father's Name *" value={form.fatherName} onChange={(e) => setForm({ ...form, fatherName: e.target.value })} />
            <input className={inputClass} required placeholder="Contact Number *" value={form.contactNumber} onChange={(e) => setForm({ ...form, contactNumber: e.target.value })} />
            <select className={inputClass} value={form.program} onChange={(e) => setForm({ ...form, program: e.target.value })}>
              {programs.map((p) => <option key={p.id} value={p.code}>{p.code}</option>)}
            </select>
            <input className={inputClass} required placeholder="Previous Qualification *" value={form.previousQualification} onChange={(e) => setForm({ ...form, previousQualification: e.target.value })} />
            <input className={inputClass} type="number" placeholder="Obtained Marks" value={form.obtainedMarks} onChange={(e) => setForm({ ...form, obtainedMarks: e.target.value })} />
            <input className={inputClass} type="number" placeholder="Total Marks" value={form.totalMarks} onChange={(e) => setForm({ ...form, totalMarks: e.target.value })} />
            <input className={inputClass} placeholder="Session" value={form.academicSession} onChange={(e) => setForm({ ...form, academicSession: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="submit" className="px-5 py-2 text-xs font-semibold bg-[#D4AF37] text-[#0B1830] rounded-sm cursor-pointer">Save Application</button>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#0B1830]/10 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F5F7FA] border-b border-[#0B1830]/10 text-xs text-[#0B1830]/70">
            <tr>
              <th className="py-3 px-4 font-medium">App No</th>
              <th className="py-3 px-4 font-medium">Applicant</th>
              <th className="py-3 px-4 font-medium">Program</th>
              <th className="py-3 px-4 font-medium">Qualification</th>
              <th className="py-3 px-4 font-medium">Status</th>
              <th className="py-3 px-4 font-medium text-right">Workflow</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0B1830]/8">
            {admissions.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 px-4 text-center text-sm text-[#0B1830]/55">
                  No admission applications yet.
                </td>
              </tr>
            ) : (
              admissions.map((a: AdmissionRecord) => (
                <tr key={a.id} className="hover:bg-[#F5F7FA]/70">
                  <td className="py-3 px-4 font-mono text-xs">{a.applicationNo}</td>
                  <td className="py-3 px-4">
                    <p className="font-medium">{a.applicantName}</p>
                    <p className="text-xs text-[#0B1830]/55">{a.fatherName} · {a.contactNumber}</p>
                  </td>
                  <td className="py-3 px-4">{a.program}</td>
                  <td className="py-3 px-4 text-xs">
                    {a.previousQualification}
                    {a.obtainedMarks && a.totalMarks ? ` (${a.obtainedMarks}/${a.totalMarks})` : ''}
                  </td>
                  <td className="py-3 px-4 text-xs font-medium">{a.status}</td>
                  <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                    {canEdit && a.status !== 'Approved' && a.status !== 'Enrolled' && (
                      <button type="button" onClick={() => void updateAdmissionStatus(a.id, 'Approved')} className="inline-flex items-center gap-1 px-2.5 py-1 text-xs bg-[#087F5B] text-white rounded-sm cursor-pointer">
                        <Check className="w-3 h-3" /> Approve
                      </button>
                    )}
                    {canEdit && a.status === 'Pending' && (
                      <button type="button" onClick={() => void updateAdmissionStatus(a.id, 'Rejected')} className="px-2.5 py-1 text-xs border border-red-300 text-red-700 rounded-sm cursor-pointer">
                        Reject
                      </button>
                    )}
                    {canEdit && a.status === 'Approved' && (
                      <button type="button" onClick={() => void enrollAdmissionAsStudent(a.id, 'A')} className="inline-flex items-center gap-1 px-2.5 py-1 text-xs bg-[#0B1830] text-[#D4AF37] rounded-sm cursor-pointer">
                        <UserPlus className="w-3 h-3" /> Enroll Student
                      </button>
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
