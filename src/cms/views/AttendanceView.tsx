import { useMemo, useState } from 'react';
import { Download, Save } from 'lucide-react';
import { useCms } from '../CmsContext';
import { exportToExcel } from '../exportUtils';
import { canEditAttendance } from '../permissions';
import { AttendanceRecord } from '../types';

export function AttendanceView() {
  const { students, attendance, currentUser, saveAttendanceBatch } = useCms();
  const canEdit = canEditAttendance(currentUser?.role ?? 'teacher');

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [selectedClass, setSelectedClass] = useState('All');
  const [draft, setDraft] = useState<Record<string, AttendanceRecord['status']>>({});

  const classes = useMemo(() => {
    const set = new Set<string>(['All']);
    students.forEach((s) => set.add(`${s.className}-${s.section}`));
    return Array.from(set);
  }, [students]);

  const classStudents = useMemo(
    () =>
      students.filter(
        (s) =>
          s.enrollmentStatus === 'Active' &&
          (selectedClass === 'All' || `${s.className}-${s.section}` === selectedClass)
      ),
    [students, selectedClass]
  );

  const getStatusFor = (studentId: string): AttendanceRecord['status'] => {
    if (draft[studentId]) return draft[studentId];
    const saved = attendance.find(
      (a) => a.studentId === studentId && a.attendanceDate === selectedDate
    );
    return saved?.status ?? 'Present';
  };

  const handleSave = async () => {
    const entries: Omit<AttendanceRecord, 'id'>[] = classStudents.map((s) => ({
      studentId: s.id,
      studentName: s.fullName,
      registrationNo: s.registrationNo,
      className: s.className,
      section: s.section,
      attendanceDate: selectedDate,
      status: getStatusFor(s.id),
      markedBy: currentUser?.fullName ?? 'Staff',
    }));
    await saveAttendanceBatch(entries);
    setDraft({});
  };

  const handleExport = () => {
    exportToExcel(
      `GACC_Attendance_${selectedDate}`,
      'Attendance',
      attendance.map((a) => ({
        Date: a.attendanceDate,
        RegNo: a.registrationNo,
        Student: a.studentName,
        Class: `${a.className}-${a.section}`,
        Status: a.status,
        MarkedBy: a.markedBy,
      }))
    );
  };

  const presentCount = classStudents.filter((s) => getStatusFor(s.id) === 'Present').length;
  const absentCount = classStudents.filter((s) => getStatusFor(s.id) === 'Absent').length;
  const leaveCount = classStudents.filter((s) => getStatusFor(s.id) === 'Leave').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border border-[#0B1830]/18 bg-white px-3 py-2 text-sm rounded-sm"
          />
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="border border-[#0B1830]/18 bg-white px-3 py-2 text-sm rounded-sm"
          >
            {classes.map((c) => (
              <option key={c} value={c}>{c === 'All' ? 'All Active Classes' : c}</option>
            ))}
          </select>
          <span className="text-xs text-[#0B1830]/65 font-mono tabular-nums">
            Present: {presentCount} · Absent: {absentCount} · Leave: {leaveCount}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={handleExport} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs bg-white border border-[#0B1830]/18 rounded-sm cursor-pointer">
            <Download className="w-3.5 h-3.5" /> Export Excel
          </button>
          {canEdit && classStudents.length > 0 && (
            <button type="button" onClick={() => void handleSave()} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0B1830] text-white rounded-sm cursor-pointer">
              <Save className="w-3.5 h-3.5" /> Submit Attendance
            </button>
          )}
        </div>
      </div>

      <div className="bg-white border border-[#0B1830]/10 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F5F7FA] border-b border-[#0B1830]/10 text-xs text-[#0B1830]/70">
            <tr>
              <th className="py-3 px-4 font-medium">Reg No</th>
              <th className="py-3 px-4 font-medium">Student Name</th>
              <th className="py-3 px-4 font-medium">Class</th>
              <th className="py-3 px-4 font-medium">Attendance Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0B1830]/8">
            {classStudents.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-12 px-4 text-center text-sm text-[#0B1830]/55">
                  No active students found for this class. Register students first in the Students module.
                </td>
              </tr>
            ) : (
              classStudents.map((s) => {
                const status = getStatusFor(s.id);
                return (
                  <tr key={s.id}>
                    <td className="py-3 px-4 font-mono text-xs">{s.registrationNo}</td>
                    <td className="py-3 px-4 font-medium">{s.fullName}</td>
                    <td className="py-3 px-4 text-xs">{s.className}-{s.section}</td>
                    <td className="py-3 px-4">
                      <div className="inline-flex gap-1.5">
                        {(['Present', 'Absent', 'Leave'] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            disabled={!canEdit}
                            onClick={() => setDraft((prev) => ({ ...prev, [s.id]: opt }))}
                            className={`px-3 py-1 text-xs rounded-sm border cursor-pointer transition-colors ${
                              status === opt
                                ? opt === 'Present'
                                  ? 'bg-[#087F5B] text-white border-[#087F5B]'
                                  : opt === 'Absent'
                                  ? 'bg-red-600 text-white border-red-600'
                                  : 'bg-[#D4AF37] text-[#0B1830] border-[#D4AF37]'
                                : 'bg-white text-[#0B1830]/70 border-[#0B1830]/15'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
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
