import React, { useState } from 'react';
import { FileDown, Plus, ShieldAlert } from 'lucide-react';
import { useCms } from '../CmsContext';
import { computeGrade, downloadResultCardPdf } from '../exportUtils';
import { canEnterMarks, canManageExams } from '../permissions';

const DEFAULT_GRADING_RULES = [
  { grade: 'A+', minPct: 80 },
  { grade: 'A', minPct: 70 },
  { grade: 'B', minPct: 60 },
  { grade: 'C', minPct: 50 },
  { grade: 'D', minPct: 40 },
  { grade: 'F', minPct: 0 },
];

export function ExaminationsView() {
  const {
    programs,
    students,
    subjects,
    examinations,
    marks,
    currentUser,
    addSubject,
    addExamination,
    upsertMark,
  } = useCms();

  const role = currentUser?.role ?? 'teacher';
  const canCreate = canManageExams(role);
  const canWriteMarks = canEnterMarks(role);

  const [subjForm, setSubjForm] = useState({ code: '', title: '', program: programs[0]?.code ?? 'D.Com', className: 'D.Com Part I', maxMarks: '100', passingMarks: '40' });
  const [examForm, setExamForm] = useState({ title: '', program: programs[0]?.code ?? 'D.Com', className: 'D.Com Part I', academicSession: '2026-2028', examDate: new Date().toISOString().slice(0, 10) });
  const [markForm, setMarkForm] = useState({ examinationId: '', studentId: '', subjectId: '', obtainedMarks: '' });

  if (!canWriteMarks) {
    return (
      <div className="bg-white border border-red-200 p-10 text-center space-y-3">
        <ShieldAlert className="w-8 h-8 text-red-600 mx-auto" />
        <h3 className="font-serif text-xl">Examination Access Restricted</h3>
        <p className="text-sm text-[#0B1830]/70">Accounts staff and website editors cannot modify examinations or student marks.</p>
      </div>
    );
  }

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjForm.code.trim() || !subjForm.title.trim()) return;
    await addSubject({
      code: subjForm.code.trim().toUpperCase(),
      title: subjForm.title.trim(),
      program: subjForm.program,
      className: subjForm.className,
      maxMarks: Number(subjForm.maxMarks) || 100,
      passingMarks: Number(subjForm.passingMarks) || 40,
    });
    setSubjForm({ ...subjForm, code: '', title: '' });
  };

  const handleAddExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examForm.title.trim()) return;
    await addExamination({
      title: examForm.title.trim(),
      program: examForm.program,
      className: examForm.className,
      academicSession: examForm.academicSession,
      examDate: examForm.examDate,
      status: 'Scheduled',
      gradingRules: DEFAULT_GRADING_RULES,
    });
    setExamForm({ ...examForm, title: '' });
  };

  const handleSaveMark = async (e: React.FormEvent) => {
    e.preventDefault();
    const stu = students.find((s) => s.id === markForm.studentId);
    const subj = subjects.find((s) => s.id === markForm.subjectId);
    if (!markForm.examinationId || !stu || !subj || markForm.obtainedMarks === '') return;
    await upsertMark({
      examinationId: markForm.examinationId,
      studentId: stu.id,
      studentName: stu.fullName,
      registrationNo: stu.registrationNo,
      subjectId: subj.id,
      subjectTitle: subj.title,
      obtainedMarks: Number(markForm.obtainedMarks),
      maxMarks: subj.maxMarks,
    });
    setMarkForm({ ...markForm, obtainedMarks: '' });
  };

  const inputClass = 'w-full border border-[#0B1830]/18 px-3 py-2 text-sm rounded-sm bg-white focus:border-[#D4AF37] focus:outline-none';

  return (
    <div className="space-y-6">
      {canCreate && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleAddSubject} className="bg-white border border-[#0B1830]/10 p-6 space-y-3">
            <h3 className="font-serif text-lg">Add Configurable Subject</h3>
            <div className="grid grid-cols-2 gap-3">
              <input className={inputClass} required placeholder="Code (e.g. ACC-101)" value={subjForm.code} onChange={(e) => setSubjForm({ ...subjForm, code: e.target.value })} />
              <input className={inputClass} required placeholder="Subject Title" value={subjForm.title} onChange={(e) => setSubjForm({ ...subjForm, title: e.target.value })} />
              <select className={inputClass} value={subjForm.program} onChange={(e) => setSubjForm({ ...subjForm, program: e.target.value })}>
                {programs.map((p) => <option key={p.id} value={p.code}>{p.code}</option>)}
              </select>
              <input className={inputClass} type="number" min="1" placeholder="Max Marks" value={subjForm.maxMarks} onChange={(e) => setSubjForm({ ...subjForm, maxMarks: e.target.value })} />
            </div>
            <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0B1830] text-white rounded-sm cursor-pointer">
              <Plus className="w-3.5 h-3.5" /> Save Subject
            </button>
          </form>

          <form onSubmit={handleAddExam} className="bg-white border border-[#0B1830]/10 p-6 space-y-3">
            <h3 className="font-serif text-lg">Create Examination</h3>
            <div className="grid grid-cols-2 gap-3">
              <input className={`${inputClass} col-span-2`} required placeholder="Exam Title (e.g. Send-Up Exam 2026)" value={examForm.title} onChange={(e) => setExamForm({ ...examForm, title: e.target.value })} />
              <select className={inputClass} value={examForm.program} onChange={(e) => setExamForm({ ...examForm, program: e.target.value })}>
                {programs.map((p) => <option key={p.id} value={p.code}>{p.code}</option>)}
              </select>
              <input className={inputClass} type="date" value={examForm.examDate} onChange={(e) => setExamForm({ ...examForm, examDate: e.target.value })} />
            </div>
            <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#D4AF37] text-[#0B1830] rounded-sm cursor-pointer">
              <Plus className="w-3.5 h-3.5" /> Schedule Exam
            </button>
          </form>
        </div>
      )}

      {/* Marks Entry */}
      <form onSubmit={handleSaveMark} className="bg-white border border-[#0B1830]/10 p-6 space-y-3">
        <h3 className="font-serif text-lg">Enter Student Marks</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <select required className={inputClass} value={markForm.examinationId} onChange={(e) => setMarkForm({ ...markForm, examinationId: e.target.value })}>
            <option value="">Select Exam…</option>
            {examinations.map((ex) => <option key={ex.id} value={ex.id}>{ex.title}</option>)}
          </select>
          <select required className={inputClass} value={markForm.studentId} onChange={(e) => setMarkForm({ ...markForm, studentId: e.target.value })}>
            <option value="">Select Student…</option>
            {students.map((s) => <option key={s.id} value={s.id}>{s.registrationNo} — {s.fullName}</option>)}
          </select>
          <select required className={inputClass} value={markForm.subjectId} onChange={(e) => setMarkForm({ ...markForm, subjectId: e.target.value })}>
            <option value="">Select Subject…</option>
            {subjects.map((sub) => <option key={sub.id} value={sub.id}>{sub.code} ({sub.maxMarks})</option>)}
          </select>
          <input required type="number" min="0" step="0.5" className={inputClass} placeholder="Obtained Marks" value={markForm.obtainedMarks} onChange={(e) => setMarkForm({ ...markForm, obtainedMarks: e.target.value })} />
          <button type="submit" className="px-4 py-2 text-xs font-semibold bg-[#087F5B] text-white rounded-sm cursor-pointer h-[38px]">
            Save Marks
          </button>
        </div>
      </form>

      {/* Recorded Marks & Result Cards */}
      <div className="bg-white border border-[#0B1830]/10 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F5F7FA] border-b border-[#0B1830]/10 text-xs text-[#0B1830]/70">
            <tr>
              <th className="py-3 px-4">Student</th>
              <th className="py-3 px-4">Subject</th>
              <th className="py-3 px-4 text-right">Marks</th>
              <th className="py-3 px-4 text-right">Percentage</th>
              <th className="py-3 px-4">Grade</th>
              <th className="py-3 px-4 text-right">Result Card</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0B1830]/8">
            {marks.length === 0 ? (
              <tr><td colSpan={6} className="py-12 text-center text-sm text-[#0B1830]/55">No marks entered yet. Add a subject, exam, and student first.</td></tr>
            ) : (
              marks.map((m) => {
                const pct = (m.obtainedMarks / m.maxMarks) * 100;
                const exam = examinations.find((e) => e.id === m.examinationId);
                const student = students.find((s) => s.id === m.studentId);
                const grade = computeGrade(pct, exam?.gradingRules ?? DEFAULT_GRADING_RULES);
                return (
                  <tr key={m.id}>
                    <td className="py-3 px-4"><p className="font-medium">{m.studentName}</p><p className="text-xs font-mono text-[#0B1830]/55">{m.registrationNo}</p></td>
                    <td className="py-3 px-4">{m.subjectTitle}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{m.obtainedMarks} / {m.maxMarks}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{pct.toFixed(1)}%</td>
                    <td className="py-3 px-4 font-semibold text-[#153E75]">{grade}</td>
                    <td className="py-3 px-4 text-right">
                      {student && exam && (
                        <button
                          type="button"
                          onClick={() =>
                            downloadResultCardPdf(
                              student,
                              exam.title,
                              marks.filter((x) => x.examinationId === exam.id && x.studentId === student.id),
                              exam.gradingRules
                            )
                          }
                          className="inline-flex items-center gap-1 text-xs text-[#153E75] hover:underline cursor-pointer"
                        >
                          <FileDown className="w-3.5 h-3.5" /> PDF Card
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
