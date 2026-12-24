import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useCms } from '../CmsContext';
import { canAccessModule } from '../permissions';
import type { CmsModule } from '../permissions';

export function OverviewView({ onNavigate }: { onNavigate: (mod: CmsModule) => void }) {
  const {
    currentUser,
    students,
    teachers,
    admissions,
    attendance,
    feeAccounts,
    feePayments,
    examinations,
    notices,
    auditLogs,
    programs,
  } = useCms();

  const role = currentUser?.role ?? 'teacher';
  const showFinance = canAccessModule(role, 'fees');
  const today = new Date().toISOString().slice(0, 10);

  const todayAttendance = attendance.filter((a) => a.attendanceDate === today);
  const presentToday = todayAttendance.filter((a) => a.status === 'Present').length;
  const attendancePct =
    todayAttendance.length > 0
      ? `${((presentToday / todayAttendance.length) * 100).toFixed(0)}%`
      : '—';

  const totalCollected = feePayments.reduce((s, p) => s + p.amountPaid, 0);
  const pendingFees = feeAccounts.reduce(
    (s, acc) => s + Math.max(0, acc.totalAmount - acc.concessionAmount - acc.paidAmount),
    0
  );

  const programChartData = useMemo(
    () =>
      programs.map((p) => ({
        name: p.code,
        count: students.filter((s) => s.program === p.code).length,
      })),
    [programs, students]
  );

  const attendancePieData = useMemo(() => {
    const present = attendance.filter((a) => a.status === 'Present').length;
    const absent = attendance.filter((a) => a.status === 'Absent').length;
    const leave = attendance.filter((a) => a.status === 'Leave').length;
    return [
      { name: 'Present', value: present, color: '#087F5B' },
      { name: 'Absent', value: absent, color: '#DC2626' },
      { name: 'Leave', value: leave, color: '#D4AF37' },
    ].filter((d) => d.value > 0);
  }, [attendance]);

  const kpis = [
    { label: 'Total Students', value: students.length.toString(), sub: `${students.filter((s) => s.enrollmentStatus === 'Active').length} active`, mod: 'students' as CmsModule },
    { label: 'Total Teachers', value: teachers.length.toString(), sub: `${teachers.filter((t) => t.employmentStatus === 'Active').length} active`, mod: 'faculty' as CmsModule },
    { label: 'New Admissions', value: admissions.filter((a) => a.status === 'Pending' || a.status === 'Under Review').length.toString(), sub: `${admissions.length} total applications`, mod: 'admissions' as CmsModule },
    { label: "Today's Attendance", value: attendancePct, sub: `${presentToday} / ${todayAttendance.length} marked`, mod: 'attendance' as CmsModule },
    ...(showFinance
      ? [
          { label: 'Fee Collected', value: `Rs. ${totalCollected.toLocaleString()}`, sub: `${feePayments.length} receipts`, mod: 'fees' as CmsModule },
          { label: 'Pending Fees', value: `Rs. ${pendingFees.toLocaleString()}`, sub: `${feeAccounts.filter((f) => f.status !== 'Paid').length} open accounts`, mod: 'fees' as CmsModule },
        ]
      : []),
    { label: 'Upcoming Exams', value: examinations.filter((e) => e.status === 'Scheduled' || e.status === 'Ongoing').length.toString(), sub: `${examinations.length} total scheduled`, mod: 'examinations' as CmsModule },
    { label: 'Published Notices', value: notices.filter((n) => n.status === 'Published').length.toString(), sub: `${notices.length} total records`, mod: 'notices' as CmsModule },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            onClick={() => canAccessModule(role, kpi.mod) && onNavigate(kpi.mod)}
            className="text-left bg-white border border-[#0B1830]/10 p-5 hover:border-[#D4AF37] transition-colors cursor-pointer"
          >
            <p className="text-xs text-[#0B1830]/60">{kpi.label}</p>
            <p className="mt-2 font-mono text-2xl font-semibold text-[#0B1830] tabular-nums">
              {kpi.value}
            </p>
            <p className="mt-1 text-xs text-[#0B1830]/50">{kpi.sub}</p>
          </button>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#0B1830]/10 p-6">
          <h3 className="font-serif text-lg text-[#0B1830] mb-1">Enrollment by Program</h3>
          <p className="text-xs text-[#0B1830]/55 mb-5">
            Live student distribution across registered programs
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={programChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E9F0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#0B1830' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#0B1830' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#153E75" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#0B1830]/10 p-6">
          <h3 className="font-serif text-lg text-[#0B1830] mb-1">Attendance Summary</h3>
          <p className="text-xs text-[#0B1830]/55 mb-5">
            Recorded Present, Absent, and Leave entries
          </p>
          {attendancePieData.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={attendancePieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {attendancePieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-center border border-dashed border-[#0B1830]/15 p-6">
              <p className="text-sm font-medium text-[#0B1830]/75">No attendance recorded yet</p>
              <p className="text-xs text-[#0B1830]/50 mt-1">
                Add students and submit daily attendance to populate this chart.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Upcoming Exams + Latest Notices + Activity Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white border border-[#0B1830]/10 p-6">
          <h3 className="font-serif text-lg text-[#0B1830] mb-4">Upcoming Examinations</h3>
          {examinations.length === 0 ? (
            <p className="text-xs text-[#0B1830]/55 py-6 text-center">No examinations scheduled yet.</p>
          ) : (
            <ul className="divide-y divide-[#0B1830]/10 text-sm">
              {examinations.slice(0, 5).map((e) => (
                <li key={e.id} className="py-3 flex justify-between gap-3">
                  <div>
                    <p className="font-medium text-[#0B1830]">{e.title}</p>
                    <p className="text-xs text-[#0B1830]/55">{e.program} · {e.className}</p>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-[#153E75] shrink-0">{e.examDate}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white border border-[#0B1830]/10 p-6">
          <h3 className="font-serif text-lg text-[#0B1830] mb-4">Latest Notices</h3>
          {notices.length === 0 ? (
            <p className="text-xs text-[#0B1830]/55 py-6 text-center">No CMS notices created yet.</p>
          ) : (
            <ul className="divide-y divide-[#0B1830]/10 text-sm">
              {notices.slice(0, 5).map((n) => (
                <li key={n.id} className="py-3">
                  <p className="font-medium text-[#0B1830] truncate">{n.title}</p>
                  <p className="text-xs text-[#0B1830]/55 mt-0.5">{n.category} · {n.status}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white border border-[#0B1830]/10 p-6">
          <h3 className="font-serif text-lg text-[#0B1830] mb-4">Recent Activity</h3>
          {auditLogs.length === 0 ? (
            <p className="text-xs text-[#0B1830]/55 py-6 text-center">No administrative actions logged yet.</p>
          ) : (
            <ul className="divide-y divide-[#0B1830]/10 text-xs">
              {auditLogs.slice(0, 6).map((log) => (
                <li key={log.id} className="py-2.5">
                  <p className="text-[#0B1830] font-medium">{log.summary}</p>
                  <p className="text-[#0B1830]/50 mt-0.5">
                    {log.action} · {log.actorRole}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
