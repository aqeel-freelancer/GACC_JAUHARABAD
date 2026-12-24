import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useCms } from '../CmsContext';
import { canManageFaculty } from '../permissions';
import { TeacherRecord } from '../types';

export function FacultyView() {
  const { teachers, departments, currentUser, addTeacher, updateTeacher } = useCms();
  const canEdit = canManageFaculty(currentUser?.role ?? 'teacher');

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    employeeId: '',
    fullName: '',
    designation: 'Lecturer',
    department: departments[1]?.name ?? 'Commerce & Management',
    subjects: '',
    assignedClasses: '',
    contactNumber: '',
    email: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim()) return;
    await addTeacher({
      employeeId: form.employeeId.trim() || `EMP-${String(teachers.length + 1).padStart(3, '0')}`,
      fullName: form.fullName.trim(),
      designation: form.designation,
      department: form.department,
      subjects: form.subjects.split(',').map((s) => s.trim()).filter(Boolean),
      assignedClasses: form.assignedClasses.split(',').map((s) => s.trim()).filter(Boolean),
      contactNumber: form.contactNumber.trim(),
      email: form.email.trim() || undefined,
      employmentStatus: 'Active',
    });
    setShowForm(false);
    setForm({ ...form, employeeId: '', fullName: '', subjects: '', assignedClasses: '', contactNumber: '', email: '' });
  };

  const inputClass = 'w-full border border-[#0B1830]/18 px-3 py-2 text-sm rounded-sm bg-white focus:border-[#D4AF37] focus:outline-none';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-[#0B1830]/70">Manage faculty profiles, departments, subjects, and employment status.</p>
        {canEdit && (
          <button type="button" onClick={() => setShowForm((v) => !v)} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0B1830] text-white rounded-sm cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Add Faculty Member
          </button>
        )}
      </div>

      {showForm && canEdit && (
        <form onSubmit={handleSubmit} className="bg-white border border-[#0B1830]/12 p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-serif text-lg">Add Faculty Profile</h3>
            <button type="button" onClick={() => setShowForm(false)} className="cursor-pointer"><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <input className={inputClass} placeholder="Employee ID" value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })} />
            <input className={inputClass} required placeholder="Full Name *" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            <input className={inputClass} placeholder="Designation" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} />
            <select className={inputClass} value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
              {departments.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
            </select>
            <input className={inputClass} placeholder="Subjects (comma separated)" value={form.subjects} onChange={(e) => setForm({ ...form, subjects: e.target.value })} />
            <input className={inputClass} placeholder="Assigned Classes" value={form.assignedClasses} onChange={(e) => setForm({ ...form, assignedClasses: e.target.value })} />
            <input className={inputClass} placeholder="Contact Number" value={form.contactNumber} onChange={(e) => setForm({ ...form, contactNumber: e.target.value })} />
            <input className={inputClass} type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="flex justify-end">
            <button type="submit" className="px-5 py-2 text-xs font-semibold bg-[#D4AF37] text-[#0B1830] rounded-sm cursor-pointer">Save Faculty Profile</button>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#0B1830]/10 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F5F7FA] border-b border-[#0B1830]/10 text-xs text-[#0B1830]/70">
            <tr>
              <th className="py-3 px-4">Emp ID</th>
              <th className="py-3 px-4">Name & Designation</th>
              <th className="py-3 px-4">Department</th>
              <th className="py-3 px-4">Subjects</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0B1830]/8">
            {teachers.length === 0 ? (
              <tr><td colSpan={5} className="py-12 text-center text-sm text-[#0B1830]/55">No faculty records added yet.</td></tr>
            ) : (
              teachers.map((t) => (
                <tr key={t.id}>
                  <td className="py-3 px-4 font-mono text-xs">{t.employeeId}</td>
                  <td className="py-3 px-4"><p className="font-medium">{t.fullName}</p><p className="text-xs text-[#0B1830]/55">{t.designation}</p></td>
                  <td className="py-3 px-4 text-xs">{t.department}</td>
                  <td className="py-3 px-4 text-xs">{t.subjects.join(', ') || '—'}</td>
                  <td className="py-3 px-4">
                    {canEdit ? (
                      <select
                        value={t.employmentStatus}
                        onChange={(e) => void updateTeacher(t.id, { employmentStatus: e.target.value as TeacherRecord['employmentStatus'] })}
                        className="text-xs border border-[#0B1830]/15 px-2 py-1 rounded-sm bg-white"
                      >
                        <option value="Active">Active</option>
                        <option value="On Leave">On Leave</option>
                        <option value="Transferred">Transferred</option>
                        <option value="Retired">Retired</option>
                      </select>
                    ) : (
                      <span className="text-xs font-medium">{t.employmentStatus}</span>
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
