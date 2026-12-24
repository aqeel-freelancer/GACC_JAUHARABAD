import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { CrestLogo } from '../components/CrestLogo';
import { useCms } from './CmsContext';
import { ROLE_LABELS } from './permissions';
import { SUPABASE_ENV_STATUS } from './supabaseClient';
import { UserRole } from './types';

function ConnectionDiagnosticCard() {
  const { connectionStatus, checkingConnection, runConnectionCheck } = useCms();

  return (
    <div className="bg-[#F5F7FA] border border-[#0B1830]/12 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-medium text-[#0B1830]">
          <Activity className="w-4 h-4 text-[#153E75]" />
          <span>Live Database Diagnostic</span>
        </div>
        <button
          type="button"
          onClick={() => void runConnectionCheck()}
          disabled={checkingConnection}
          className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 bg-[#0B1830] hover:bg-[#153E75] text-white rounded-sm cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${checkingConnection ? 'animate-spin' : ''}`} />
          <span>{checkingConnection ? 'Testing…' : 'Test Database Connection'}</span>
        </button>
      </div>

      {connectionStatus && (
        <div className="space-y-2 pt-2 border-t border-[#0B1830]/10">
          <div className="flex flex-wrap gap-2 text-[11px]">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 border font-medium ${
                connectionStatus.configured
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {connectionStatus.configured ? (
                <CheckCircle2 className="w-3 h-3" />
              ) : (
                <XCircle className="w-3 h-3" />
              )}
              Configured
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 border font-medium ${
                connectionStatus.reachable
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}
            >
              {connectionStatus.reachable ? (
                <CheckCircle2 className="w-3 h-3" />
              ) : (
                <XCircle className="w-3 h-3" />
              )}
              Reachable
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 border font-medium ${
                connectionStatus.schemaReady
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}
            >
              {connectionStatus.schemaReady ? (
                <CheckCircle2 className="w-3 h-3" />
              ) : (
                <XCircle className="w-3 h-3" />
              )}
              Schema Ready
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 border font-medium ${
                connectionStatus.authReachable
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}
            >
              {connectionStatus.authReachable ? (
                <CheckCircle2 className="w-3 h-3" />
              ) : (
                <XCircle className="w-3 h-3" />
              )}
              Auth API{connectionStatus.authStatus ? ` (${connectionStatus.authStatus})` : ''}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-[#0B1830]/75 bg-white border border-[#0B1830]/10 px-3 py-2 font-mono">
            <p>Project Ref: {SUPABASE_ENV_STATUS.urlProjectRef || 'custom'}</p>
            <p>Key Type: {SUPABASE_ENV_STATUS.keyType}</p>
            <p>
              Key Match:{' '}
              {SUPABASE_ENV_STATUS.projectMatch === true
                ? 'MATCH'
                : SUPABASE_ENV_STATUS.projectMatch === false
                  ? 'MISMATCH'
                  : SUPABASE_ENV_STATUS.keyType === 'publishable'
                    ? 'via API'
                    : 'unknown'}
            </p>
            <p>
              Email Auth:{' '}
              {connectionStatus.emailAuthEnabled === true
                ? 'Enabled'
                : connectionStatus.emailAuthEnabled === false
                  ? 'DISABLED'
                  : 'unknown'}
            </p>
          </div>
          <p className="text-xs leading-relaxed text-[#0B1830]/80">{connectionStatus.message}</p>
          {connectionStatus.missingTables && connectionStatus.missingTables.length > 0 && (
            <p className="text-[11px] font-mono text-amber-900 bg-amber-50 border border-amber-200 px-2.5 py-1.5">
              Missing tables: {connectionStatus.missingTables.join(', ')}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function AdminAuthGate() {
  const {
    isConfigured,
    authLoading,
    signInWithSupabase,
    resetPasswordWithSupabase,
    updatePasswordWithSupabase,
    cancelPasswordRecovery,
    isPasswordRecovery,
    recoverySessionReady,
    recoveryError,
    enterPreviewRole,
  } = useCms();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [previewRole, setPreviewRole] = useState<UserRole>('super_admin');
  const [previewName, setPreviewName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);
  const [resetRedirectUsed, setResetRedirectUsed] = useState<string | null>(null);
  const [recoverySuccess, setRecoverySuccess] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setResetSent(false);
    setSubmitting(true);
    const res = await signInWithSupabase(email.trim(), password);
    setSubmitting(false);
    if (res.error) setErrorMsg(res.error);
  };

  const handleReset = async () => {
    if (!email.trim()) {
      setErrorMsg('Enter your registered email address first.');
      return;
    }
    setErrorMsg(null);
    setResetSent(false);
    setSubmitting(true);
    const res = await resetPasswordWithSupabase(email.trim());
    setSubmitting(false);
    if (res.error) {
      setErrorMsg(res.error);
    } else {
      setResetRedirectUsed(res.redirectUrl ?? null);
      setResetSent(true);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (newPassword.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    const res = await updatePasswordWithSupabase(newPassword);
    setSubmitting(false);
    if (res.error) {
      setErrorMsg(res.error);
    } else {
      setNewPassword('');
      setConfirmPassword('');
      setRecoverySuccess(true);
    }
  };

  const downloadSetupGuide = (e: React.MouseEvent) => {
    e.preventDefault();
    const guide = [
      'GACC Jauharabad — Supabase Setup Guide',
      '======================================',
      '1. Verify Environment Variables (exact names required by Vite):',
      '   - VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co',
      '   - VITE_SUPABASE_ANON_KEY=<your-anon-public-key>',
      '   (NEVER put SUPABASE_SERVICE_ROLE_KEY in any VITE_* variable.)',
      '   Restart or redeploy the app after adding/editing secrets.',
      '',
      '2. Execute the Database Migration:',
      '   - Open Supabase Dashboard -> SQL Editor -> New Query',
      '   - Paste the complete contents of supabase/migrations/001_init_cms.sql',
      '   - Click Run. Verify zero errors and that tables appear in Table Editor.',
      '   - Note: Only real structural catalog rows (roles, 5 departments, 6 programs,',
      '     9 subject combinations) are seeded. Zero fake student/staff records.',
      '',
      '3. Create the First Super Admin User:',
      '   - Open Supabase Dashboard -> Authentication -> Users -> Add User',
      '   - Create your admin account with email & strong password.',
      '   - In SQL Editor, uncomment and run the First Super Admin SQL snippet at the',
      '     bottom of supabase/migrations/001_init_cms.sql with that exact email:',
      '',
      '     insert into public.profiles (id, email, full_name, role_slug, is_active)',
      '     select id, email, \'Super Admin\', \'super_admin\', true',
      '     from auth.users',
      '     where email = \'your-admin-email@example.com\'',
      '     on conflict (id) do update',
      '       set role_slug = \'super_admin\', is_active = true;',
      '',
      '4. Optional Storage Buckets (for uploads):',
      '   - Run the commented storage.buckets snippet at the end of 001_init_cms.sql.',
      '',
      '5. Test Connection in the Website:',
      '   - Visit /admin and click "Test Database Connection".',
      '   - Confirm Configured, Reachable, and Schema Ready all show green.',
      '   - Sign in, add a test notice or student record, and refresh the page to',
      '     confirm permanent storage in Supabase.',
    ].join('\n');
    const blob = new Blob([guide], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'GACC_Supabase_Setup_Guide.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#0B1830] text-white flex items-center justify-center">
        <p className="text-sm text-white/75">Checking authentication session…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#0B1830] flex flex-col lg:flex-row">
      {/* Left Institutional Panel */}
      <div className="lg:w-[44%] bg-[#0B1830] text-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between">
        <div>
          <Link to="/" className="inline-flex items-center gap-3 text-white">
            <CrestLogo size={42} />
            <div>
              <p className="font-serif text-lg font-semibold leading-tight">GACC Jauharabad</p>
              <p className="text-xs text-[#D4AF37]">College Management System</p>
            </div>
          </Link>

          <h1 className="font-serif text-3xl sm:text-4xl font-medium mt-14 leading-tight">
            Administrative & Academic Portal
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/75 max-w-md">
            Centralized workspace for admissions, student registration, attendance, fee accounts,
            examinations, faculty records, library circulation, notices, and audit logs.
          </p>

          <div className="mt-10 space-y-4 text-sm text-white/80">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
              <span>Strict role-based access control across 7 distinct institutional roles.</span>
            </div>
            <div className="flex items-start gap-3">
              <Database className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
              <span>
                Production PostgreSQL schema with Row Level Security ready in{' '}
                <code className="text-[#E5C96B]">supabase/migrations/001_init_cms.sql</code>.
              </span>
            </div>
            <div className="flex items-start gap-3">
              <Lock className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
              <span>Service-role keys are strictly excluded from browser code.</span>
            </div>
          </div>
        </div>

        <Link to="/" className="mt-12 text-xs text-white/60 hover:text-[#D4AF37] transition-colors">
          ← Return to Public College Website
        </Link>
      </div>

      {/* Right Sign-In / Configuration Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-lg space-y-6">
          {isPasswordRecovery || recoveryError ? (
            <div className="bg-white border border-[#0B1830]/12 p-8 sm:p-10 space-y-6 shadow-sm">
              <div className="flex items-center gap-2 text-xs text-[#153E75] font-medium">
                <KeyRound className="w-4 h-4" />
                <span>Account Password Recovery</span>
              </div>

              {recoveryError || !recoverySessionReady ? (
                <div className="space-y-4">
                  <h2 className="font-serif text-2xl sm:text-3xl">Reset Link Unavailable</h2>
                  <p className="text-xs sm:text-sm text-red-700 bg-red-50 border border-red-200 p-3.5 leading-relaxed">
                    {recoveryError ||
                      'Your password recovery session could not be verified or has expired. Please request a fresh password reset email from the sign-in screen.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      setRecoverySuccess(false);
                      void cancelPasswordRecovery();
                    }}
                    className="w-full bg-[#0B1830] hover:bg-[#153E75] text-white py-3 text-sm font-medium rounded-sm cursor-pointer"
                  >
                    Back to Sign In
                  </button>
                </div>
              ) : (
                <form onSubmit={handleUpdatePassword} className="space-y-5">
                  <div>
                    <h2 className="font-serif text-2xl sm:text-3xl">Set New Password</h2>
                    <p className="text-xs text-[#0B1830]/70 mt-1.5 leading-relaxed">
                      Choose a strong new password (at least 8 characters) to complete your account
                      recovery.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#0B1830]/75 mb-1.5">
                      New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? 'text' : 'password'}
                        required
                        minLength={8}
                        autoComplete="new-password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full border border-[#0B1830]/20 px-3.5 py-2.5 pr-10 text-sm rounded-sm focus:border-[#D4AF37] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword((v) => !v)}
                        aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#0B1830]/55 hover:text-[#0B1830] cursor-pointer"
                      >
                        {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#0B1830]/75 mb-1.5">
                      Confirm New Password
                    </label>
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full border border-[#0B1830]/20 px-3.5 py-2.5 text-sm rounded-sm focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  {errorMsg && (
                    <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3">{errorMsg}</p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-[#0B1830] hover:bg-[#153E75] text-white py-3 text-sm font-medium rounded-sm cursor-pointer disabled:opacity-50"
                  >
                    {submitting ? 'Updating Password…' : 'Update Password & Continue'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      void cancelPasswordRecovery();
                    }}
                    className="w-full text-xs text-[#153E75] hover:underline cursor-pointer"
                  >
                    Cancel and return to Sign In
                  </button>
                </form>
              )}
            </div>
          ) : isConfigured ? (
            <div className="bg-white border border-[#0B1830]/12 p-8 sm:p-10 space-y-6 shadow-sm">
              <form onSubmit={handleLogin} className="space-y-5">
                <div className="flex items-center gap-2 text-xs text-[#087F5B] font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Supabase Environment Detected</span>
                </div>
                {SUPABASE_ENV_STATUS.hadExtraPath && SUPABASE_ENV_STATUS.normalizedOrigin && (
                  <p className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200 px-3 py-2 leading-relaxed">
                    Note: Extra path or trailing slash was stripped from{' '}
                    <code className="font-mono">VITE_SUPABASE_URL</code>. Active base URL:{' '}
                    <code className="font-mono">{SUPABASE_ENV_STATUS.normalizedOrigin}</code>.
                  </p>
                )}
                {SUPABASE_ENV_STATUS.projectWarning && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 leading-relaxed">
                    {SUPABASE_ENV_STATUS.projectWarning}
                  </p>
                )}
                <h2 className="font-serif text-2xl sm:text-3xl">Staff Sign In</h2>

                <div>
                  <label className="block text-xs font-medium text-[#0B1830]/75 mb-1.5">Email Address</label>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border border-[#0B1830]/20 px-3.5 py-2.5 text-sm rounded-sm focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#0B1830]/75 mb-1.5">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full border border-[#0B1830]/20 px-3.5 py-2.5 pr-10 text-sm rounded-sm focus:border-[#D4AF37] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#0B1830]/55 hover:text-[#0B1830] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {errorMsg && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3">{errorMsg}</p>
                )}
                {recoverySuccess && (
                  <p className="text-xs text-[#087F5B] bg-emerald-50 border border-emerald-200 p-3">
                    Password updated successfully. You may now sign in with your new password.
                  </p>
                )}
                {resetSent && (
                  <div className="text-xs text-[#087F5B] bg-emerald-50 border border-emerald-200 p-3 space-y-1">
                    <p>Password reset link sent if an account exists for that email.</p>
                    {resetRedirectUsed && (
                      <p className="text-[11px] text-[#087F5B]/85 break-all">
                        Recovery redirect: <code className="font-mono">{resetRedirectUsed}</code>
                      </p>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#0B1830] hover:bg-[#153E75] text-white py-3 text-sm font-medium rounded-sm cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Signing in…' : 'Sign In Securely'}
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="w-full text-xs text-[#153E75] hover:underline cursor-pointer"
                >
                  Forgot password? Send reset link
                </button>
              </form>

              <div className="pt-4 border-t border-[#0B1830]/10">
                <ConnectionDiagnosticCard />
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Honest Supabase Configuration Box */}
              <div className="bg-white border border-amber-300/80 p-6 sm:p-7 space-y-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <h2 className="font-serif text-xl text-[#0B1830]">
                      Database Credentials Not Yet Loaded in App Environment
                    </h2>
                    <p className="text-xs sm:text-sm text-[#0B1830]/72 mt-1.5 leading-relaxed">
                      If you recently saved your Supabase secrets, verify the exact variable names
                      below and restart or redeploy the app. No data is permanently saved until
                      both variables are active, and no fake college records are preloaded.
                    </p>
                  </div>
                </div>

                <div className="bg-[#F5F7FA] border border-[#0B1830]/10 p-4 font-mono text-xs space-y-1 text-[#0B1830]/85">
                  <p>
                    VITE_SUPABASE_URL=
                    {SUPABASE_ENV_STATUS.hasUrl
                      ? SUPABASE_ENV_STATUS.validUrlFormat
                        ? SUPABASE_ENV_STATUS.hadExtraPath
                          ? `(normalized -> ${SUPABASE_ENV_STATUS.normalizedOrigin})`
                          : `(${SUPABASE_ENV_STATUS.normalizedOrigin})`
                        : SUPABASE_ENV_STATUS.isDashboardUrl
                          ? '(invalid — Dashboard URL detected)'
                          : '(invalid — must start with https://)'
                      : '<missing>'}
                  </p>
                  <p>
                    VITE_SUPABASE_ANON_KEY=
                    {SUPABASE_ENV_STATUS.hasAnonKey
                      ? `(${SUPABASE_ENV_STATUS.keyType})`
                      : '<missing>'}
                  </p>
                </div>

                {SUPABASE_ENV_STATUS.urlError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 leading-relaxed">
                    {SUPABASE_ENV_STATUS.urlError}
                  </p>
                )}
                {SUPABASE_ENV_STATUS.projectWarning && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 leading-relaxed">
                    {SUPABASE_ENV_STATUS.projectWarning}
                  </p>
                )}

                <ConnectionDiagnosticCard />

                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="text-[#0B1830]/65">
                    Migration ready: <strong>supabase/migrations/001_init_cms.sql</strong>
                  </span>
                  <a
                    href="#/admin"
                    onClick={downloadSetupGuide}
                    className="inline-flex items-center gap-1 text-[#153E75] font-medium hover:underline"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download Setup Guide
                  </a>
                </div>
              </div>

              {/* In-Memory Preview Mode */}
              <div className="bg-white border border-[#0B1830]/12 p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-2 text-xs text-[#153E75] font-medium">
                  <KeyRound className="w-4 h-4" />
                  <span>Interactive Preview Workspace (In-Memory Only)</span>
                </div>
                <p className="text-xs leading-relaxed text-[#0B1830]/70">
                  Test every module, RBAC permission boundary, chart, PDF receipt, and Excel export
                  using session-only memory. Refreshing the page clears preview entries.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#0B1830]/75 mb-1.5">
                      Display Name
                    </label>
                    <input
                      type="text"
                      value={previewName}
                      onChange={(e) => setPreviewName(e.target.value)}
                      placeholder="e.g., Office Reviewer"
                      className="w-full border border-[#0B1830]/20 px-3 py-2 text-sm rounded-sm focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#0B1830]/75 mb-1.5">
                      Preview Role
                    </label>
                    <select
                      value={previewRole}
                      onChange={(e) => setPreviewRole(e.target.value as UserRole)}
                      className="w-full border border-[#0B1830]/20 px-3 py-2 text-sm rounded-sm bg-white focus:border-[#D4AF37] focus:outline-none"
                    >
                      {(Object.keys(ROLE_LABELS) as UserRole[]).map((role) => (
                        <option key={role} value={role}>
                          {ROLE_LABELS[role]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => enterPreviewRole(previewRole, previewName)}
                  className="w-full bg-[#0B1830] hover:bg-[#153E75] text-white py-3 text-sm font-medium rounded-sm cursor-pointer transition-colors"
                >
                  Open Preview Workspace as {ROLE_LABELS[previewRole]}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
