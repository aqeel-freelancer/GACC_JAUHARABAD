import React, { useState } from 'react';
import {
  Activity,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Calendar,
  CalendarCheck,
  Clock,
  ExternalLink,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdminAuthGate } from '../cms/AdminAuthGate';
import { useCms } from '../cms/CmsContext';
import { CmsModule, ROLE_LABELS, canAccessModule } from '../cms/permissions';
import { AdmissionsView } from '../cms/views/AdmissionsView';
import { AttendanceView } from '../cms/views/AttendanceView';
import { ExaminationsView } from '../cms/views/ExaminationsView';
import { FacultyView } from '../cms/views/FacultyView';
import { FeesView } from '../cms/views/FeesView';
import { NoticesView } from '../cms/views/NoticesView';
import { OverviewView } from '../cms/views/OverviewView';
import {
  AuditLogsView,
  CertificatesView,
  DocumentsView,
  EventsView,
  LibraryView,
  ReportsView,
  TimetableView,
  UsersView,
} from '../cms/views/SecondaryViews';
import { StudentsView } from '../cms/views/StudentsView';
import { CrestLogo } from '../components/CrestLogo';
import { SeoHead } from '../components/SeoHead';

const NAV_ITEMS: { id: CmsModule; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'students', label: 'Students', icon: Users },
  { id: 'admissions', label: 'Admissions', icon: UserPlus },
  { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
  { id: 'fees', label: 'Fees & Accounts', icon: Wallet },
  { id: 'examinations', label: 'Examinations', icon: GraduationCap },
  { id: 'faculty', label: 'Faculty & Staff', icon: UserCheck },
  { id: 'notices', label: 'Notices', icon: Bell },
  { id: 'timetable', label: 'Timetable', icon: Clock },
  { id: 'library', label: 'Library', icon: BookOpen },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'documents', label: 'Documents', icon: FileText },
  { id: 'certificates', label: 'Certificates', icon: Award },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'audit', label: 'Audit Logs', icon: Activity },
  { id: 'users', label: 'Users & Roles', icon: ShieldCheck },
];

export function AdminPage() {
  const {
    currentUser,
    isPasswordRecovery,
    recoveryError,
    mode,
    adminNotice,
    dataLoading,
    refreshAllFromSupabase,
    signOut,
    exitPreview,
  } = useCms();
  const [activeMod, setActiveMod] = useState<CmsModule>('overview');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  if (!currentUser || isPasswordRecovery || recoveryError) {
    return (
      <>
        <SeoHead title="Admin Portal — GACC Jauharabad" description="College Management System for Govt. Associate College of Commerce, Jauharabad." />
        <AdminAuthGate />
      </>
    );
  }

  const allowedNav = NAV_ITEMS.filter((item) => canAccessModule(currentUser.role, item.id));
  const currentTitle = NAV_ITEMS.find((n) => n.id === activeMod)?.label ?? 'Dashboard';

  const renderModule = () => {
    if (!canAccessModule(currentUser.role, activeMod)) {
      return <OverviewView onNavigate={setActiveMod} />;
    }
    switch (activeMod) {
      case 'overview':
        return <OverviewView onNavigate={setActiveMod} />;
      case 'students':
        return <StudentsView />;
      case 'admissions':
        return <AdmissionsView />;
      case 'attendance':
        return <AttendanceView />;
      case 'fees':
        return <FeesView />;
      case 'examinations':
        return <ExaminationsView />;
      case 'faculty':
        return <FacultyView />;
      case 'notices':
        return <NoticesView />;
      case 'timetable':
        return <TimetableView />;
      case 'library':
        return <LibraryView />;
      case 'events':
        return <EventsView />;
      case 'documents':
        return <DocumentsView />;
      case 'certificates':
        return <CertificatesView />;
      case 'reports':
        return <ReportsView />;
      case 'audit':
        return <AuditLogsView />;
      case 'users':
        return <UsersView />;
      default:
        return <OverviewView onNavigate={setActiveMod} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#0B1830] flex">
      <SeoHead title={`${currentTitle} — GACC CMS`} description="College Management System Dashboard." />

      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-[#0B1830] text-white shrink-0 transition-all duration-200 ${
          collapsed ? 'w-[76px]' : 'w-[256px]'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
          <Link to="/" className="flex items-center gap-2.5 overflow-hidden">
            <CrestLogo size={32} className="shrink-0" />
            {!collapsed && (
              <span className="font-serif text-sm font-semibold whitespace-nowrap truncate">
                GACC CMS
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label="Toggle sidebar"
            className="text-white/65 hover:text-[#D4AF37] cursor-pointer"
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 space-y-0.5 px-2">
          {allowedNav.map((item) => {
            const Icon = item.icon;
            const active = activeMod === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveMod(item.id)}
                title={item.label}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#153E75] text-[#E5C96B] font-medium'
                    : 'text-white/75 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-2">
          {!collapsed && (
            <div className="px-2 py-1 text-xs">
              <p className="font-medium text-white truncate">{currentUser.fullName}</p>
              <p className="text-[#D4AF37] truncate">{ROLE_LABELS[currentUser.role]}</p>
            </div>
          )}
          <button
            type="button"
            onClick={() => (mode === 'preview-memory' ? exitPreview() : void signOut())}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs text-white/80 hover:text-[#D4AF37] border border-white/15 rounded-sm cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            {!collapsed && <span>{mode === 'preview-memory' ? 'Exit Preview' : 'Sign Out'}</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenu && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 bg-[#0B1830] text-white flex flex-col h-full">
            <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
              <span className="font-serif text-base font-semibold">GACC CMS</span>
              <button type="button" onClick={() => setMobileMenu(false)} className="cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
              {allowedNav.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveMod(item.id);
                      setMobileMenu(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-sm ${
                      activeMod === item.id ? 'bg-[#153E75] text-[#E5C96B]' : 'text-white/80'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
          <div className="flex-1 bg-black/50" onClick={() => setMobileMenu(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-[#0B1830]/10 px-4 sm:px-8 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button type="button" onClick={() => setMobileMenu(true)} className="lg:hidden p-1.5 cursor-pointer" aria-label="Open menu">
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-[11px] text-[#0B1830]/55 truncate">
                Admin / {currentTitle}
              </p>
              <h1 className="font-serif text-lg sm:text-xl font-medium truncate">{currentTitle}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {mode === 'supabase-live' && (
              <button
                type="button"
                onClick={() => void refreshAllFromSupabase()}
                disabled={dataLoading}
                className="hidden sm:inline-flex items-center gap-1.5 text-xs px-2.5 py-1 bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 rounded-sm cursor-pointer disabled:opacity-50"
                title="Refresh records from Supabase"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${dataLoading ? 'animate-spin' : ''}`} />
                <span>{dataLoading ? 'Syncing…' : 'Sync DB'}</span>
              </button>
            )}
            <span className="hidden sm:inline text-xs px-2.5 py-1 bg-[#F5F7FA] border border-[#0B1830]/12 text-[#0B1830]/75 whitespace-nowrap">
              {mode === 'supabase-live' ? 'Supabase Live' : 'Preview Mode (In-Memory)'}
            </span>
            <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#153E75] hover:underline whitespace-nowrap">
              <span>Public Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        {mode === 'preview-memory' && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-8 py-2 text-xs text-amber-900">
            Session Preview Only: Records entered here are stored in browser memory and are not permanently saved until <code className="font-mono">VITE_SUPABASE_URL</code> and <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> are loaded into the app environment.
          </div>
        )}

        <main className="flex-1 p-4 sm:p-8 overflow-x-hidden">
          {renderModule()}
        </main>
      </div>

      {/* Admin Toast */}
      {adminNotice && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#0B1830] text-white border border-[#D4AF37]/50 px-5 py-3 shadow-xl text-sm">
          {adminNotice}
        </div>
      )}
    </div>
  );
}
