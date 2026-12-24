import { createClient, SupabaseClient } from '@supabase/supabase-js';

function stripQuotesAndTrim(value?: string): string {
  if (!value) return '';
  return value.trim().replace(/^(['"])(.*)\1$/, '$2').trim();
}

interface NormalizedSupabaseUrl {
  rawPresent: boolean;
  normalizedUrl: string;
  valid: boolean;
  isDashboardUrl: boolean;
  hadExtraPath: boolean;
  suggestedApiUrl: string | null;
  error: string | null;
}

function normalizeSupabaseUrl(rawInput?: string): NormalizedSupabaseUrl {
  const cleaned = stripQuotesAndTrim(rawInput);
  if (!cleaned) {
    return {
      rawPresent: false,
      normalizedUrl: '',
      valid: false,
      isDashboardUrl: false,
      hadExtraPath: false,
      suggestedApiUrl: null,
      error: null,
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(cleaned);
  } catch {
    return {
      rawPresent: true,
      normalizedUrl: '',
      valid: false,
      isDashboardUrl: false,
      hadExtraPath: false,
      suggestedApiUrl: null,
      error:
        'VITE_SUPABASE_URL is not a valid URL. Use the exact format: https://<project-ref>.supabase.co',
    };
  }

  if (parsed.protocol !== 'https:') {
    return {
      rawPresent: true,
      normalizedUrl: '',
      valid: false,
      isDashboardUrl: false,
      hadExtraPath: false,
      suggestedApiUrl: null,
      error:
        'VITE_SUPABASE_URL must start with https:// (for example: https://<project-ref>.supabase.co).',
    };
  }

  const host = parsed.hostname.toLowerCase();
  if (host === 'supabase.com' || host === 'www.supabase.com' || host === 'app.supabase.com') {
    const projectMatch = parsed.pathname.match(/\/project\/([a-z0-9]{10,32})/i);
    const suggestedApiUrl = projectMatch ? `https://${projectMatch[1]}.supabase.co` : null;
    return {
      rawPresent: true,
      normalizedUrl: '',
      valid: false,
      isDashboardUrl: true,
      hadExtraPath: true,
      suggestedApiUrl,
      error: suggestedApiUrl
        ? `VITE_SUPABASE_URL is set to a Supabase Dashboard page instead of the Project API URL. Replace it with: ${suggestedApiUrl}`
        : 'VITE_SUPABASE_URL is set to a Supabase Dashboard page instead of the Project API URL (https://<project-ref>.supabase.co).',
    };
  }

  const pathTrimmed = parsed.pathname.replace(/\/+$/, '');
  const hadExtraPath = Boolean(pathTrimmed || parsed.search || parsed.hash);

  // Strip trailing slashes or accidental subpaths (e.g. /rest/v1, /auth/v1, /auth/v1/token)
  // so Supabase GoTrue/PostgREST never receive malformed double slashes or invalid request URIs.
  return {
    rawPresent: true,
    normalizedUrl: parsed.origin,
    valid: true,
    isDashboardUrl: false,
    hadExtraPath,
    suggestedApiUrl: null,
    error: null,
  };
}

type SupabaseKeyType = 'missing' | 'anon-jwt' | 'publishable' | 'service-role-jwt' | 'secret' | 'unknown';

interface ProjectKeyInspection {
  keyType: SupabaseKeyType;
  urlProjectRef: string | null;
  keyProjectRef: string | null;
  projectMatch: boolean | null;
  projectMismatch: boolean;
  isSecretKey: boolean;
  warning: string | null;
}

function decodeJwtPayloadSafe(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const decoded = atob(padded);
    const parsed = JSON.parse(decoded);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function inspectProjectAndKey(normalizedOrigin: string, rawKey: string): ProjectKeyInspection {
  let urlProjectRef: string | null = null;
  if (normalizedOrigin) {
    try {
      const host = new URL(normalizedOrigin).hostname.toLowerCase();
      const match = host.match(/^([a-z0-9]{10,32})\.supabase\.co$/i);
      urlProjectRef = match ? match[1] : null;
    } catch {
      urlProjectRef = null;
    }
  }

  if (!rawKey) {
    return {
      keyType: 'missing',
      urlProjectRef,
      keyProjectRef: null,
      projectMatch: null,
      projectMismatch: false,
      isSecretKey: false,
      warning: null,
    };
  }

  if (rawKey.startsWith('sb_secret_')) {
    return {
      keyType: 'secret',
      urlProjectRef,
      keyProjectRef: null,
      projectMatch: null,
      projectMismatch: false,
      isSecretKey: true,
      warning:
        'A Supabase SECRET key (sb_secret_...) was placed in VITE_SUPABASE_ANON_KEY. Replace it immediately with your public Publishable or anon key.',
    };
  }

  if (rawKey.startsWith('sb_publishable_')) {
    return {
      keyType: 'publishable',
      urlProjectRef,
      keyProjectRef: null,
      projectMatch: null,
      projectMismatch: false,
      isSecretKey: false,
      warning: null,
    };
  }

  const payload = decodeJwtPayloadSafe(rawKey);
  if (payload) {
    const role = typeof payload.role === 'string' ? payload.role : '';
    const ref = typeof payload.ref === 'string' ? payload.ref : null;
    if (role === 'service_role') {
      return {
        keyType: 'service-role-jwt',
        urlProjectRef,
        keyProjectRef: ref,
        projectMatch: urlProjectRef && ref ? ref === urlProjectRef : null,
        projectMismatch: Boolean(urlProjectRef && ref && ref !== urlProjectRef),
        isSecretKey: true,
        warning:
          'A privileged service_role key was placed in VITE_SUPABASE_ANON_KEY. Never expose service_role in browser variables — replace it with your public anon key.',
      };
    }
    const mismatch = Boolean(urlProjectRef && ref && ref !== urlProjectRef);
    return {
      keyType: role === 'anon' ? 'anon-jwt' : 'unknown',
      urlProjectRef,
      keyProjectRef: ref,
      projectMatch: urlProjectRef && ref ? ref === urlProjectRef : null,
      projectMismatch: mismatch,
      isSecretKey: false,
      warning: mismatch
        ? `Project mismatch detected: VITE_SUPABASE_URL points to project "${urlProjectRef}", but VITE_SUPABASE_ANON_KEY belongs to project "${ref}". Update both to the same Supabase project.`
        : null,
    };
  }

  return {
    keyType: 'unknown',
    urlProjectRef,
    keyProjectRef: null,
    projectMatch: null,
    projectMismatch: false,
    isSecretKey: false,
    warning:
      'VITE_SUPABASE_ANON_KEY format was not recognized as a Supabase anon JWT or sb_publishable_ key. Verify you copied the full public key from Project Settings → API Keys.',
  };
}

const rawSupabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const rawSupabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const urlInfo = normalizeSupabaseUrl(rawSupabaseUrl);
const supabaseUrl = urlInfo.normalizedUrl;
const supabaseAnonKey = stripQuotesAndTrim(rawSupabaseAnonKey);
const keyInfo = inspectProjectAndKey(supabaseUrl, supabaseAnonKey);

export const isSupabaseConfigured = Boolean(
  urlInfo.valid && supabaseUrl && supabaseAnonKey && !keyInfo.isSecretKey
);

export interface InitialRecoveryState {
  isRecoveryUrl: boolean;
  hasAuthCallbackParams: boolean;
  errorDescription: string | null;
}

function captureAndNormalizeRecoveryUrl(): InitialRecoveryState {
  if (typeof window === 'undefined') {
    return { isRecoveryUrl: false, hasAuthCallbackParams: false, errorDescription: null };
  }

  const searchParams = new URLSearchParams(window.location.search);
  const rawHash = window.location.hash || '';

  // Support both single-hash (#access_token=...&type=recovery) and double-hash
  // (#/admin#access_token=...&type=recovery) links produced with HashRouter.
  let authHashSegment = '';
  const secondHashIndex = rawHash.indexOf('#', 1);
  if (secondHashIndex !== -1) {
    authHashSegment = rawHash.slice(secondHashIndex + 1);
  } else if (rawHash.startsWith('#') && rawHash.includes('=')) {
    authHashSegment = rawHash.slice(1);
  }

  const hashParams = new URLSearchParams(authHashSegment);

  const hasTokenOrCode = Boolean(
    hashParams.get('access_token') ||
      hashParams.get('refresh_token') ||
      searchParams.get('code') ||
      searchParams.get('token_hash')
  );
  const typeParam = (hashParams.get('type') || searchParams.get('type') || '').toLowerCase();
  const isRecoveryFlag = searchParams.get('recovery') === '1' || typeParam === 'recovery';

  const rawErrorDesc =
    hashParams.get('error_description') ||
    searchParams.get('error_description') ||
    hashParams.get('error') ||
    searchParams.get('error');
  const errorDescription = rawErrorDesc ? rawErrorDesc.replace(/\+/g, ' ').trim() : null;

  const hasAuthCallbackParams = hasTokenOrCode || Boolean(errorDescription);

  // If Supabase appended a second hash after #/admin, collapse to a single hash
  // before createClient() runs so supabase-js can parse the recovery session natively.
  if (secondHashIndex !== -1 && (hasTokenOrCode || isRecoveryFlag || errorDescription)) {
    const cleanPath = window.location.pathname || '/';
    const search = window.location.search || '';
    window.history.replaceState(null, '', `${cleanPath}${search}#${authHashSegment}`);
  }

  return {
    isRecoveryUrl: isRecoveryFlag || (hasTokenOrCode && searchParams.get('recovery') === '1'),
    hasAuthCallbackParams,
    errorDescription: isRecoveryFlag || hasTokenOrCode ? errorDescription : null,
  };
}

const initialRecoveryState = captureAndNormalizeRecoveryUrl();

export function getInitialRecoveryState(): InitialRecoveryState {
  return initialRecoveryState;
}

export function getPasswordRecoveryRedirectUrl(): string {
  if (typeof window === 'undefined') return '';
  const cleanPath = (window.location.pathname || '/').replace(/\/+$/, '');
  const basePath = cleanPath || '';
  // No '#' in redirectTo so Supabase never produces a broken double-hash (/#/admin#access_token=...)
  // in implicit flow, while PKCE appends &code=... cleanly. App.tsx routes ?recovery=1 directly to /admin.
  return `${window.location.origin}${basePath}/?recovery=1`;
}

export function getAdminHashUrl(): string {
  if (typeof window === 'undefined') return '#/admin';
  const cleanPath = (window.location.pathname || '/').replace(/\/+$/, '');
  return `${window.location.origin}${cleanPath}/#/admin`;
}

export function clearRecoveryUrlParamsToAdmin(): void {
  if (typeof window === 'undefined') return;
  window.history.replaceState(null, '', getAdminHashUrl());
}

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return client;
}

export function formatSupabaseErrorMessage(
  rawMessage?: string,
  errorCode?: string,
  errorStatus?: number
): string {
  const msg = rawMessage || 'Unknown Supabase error.';
  const lower = msg.toLowerCase();
  const code = (errorCode || '').toLowerCase();
  const metaParts: string[] = [];
  if (typeof errorStatus === 'number' && errorStatus > 0) metaParts.push(`HTTP ${errorStatus}`);
  if (errorCode) metaParts.push(errorCode);
  const metaSuffix = metaParts.length > 0 ? ` [${metaParts.join(' · ')}]` : '';

  if (lower.includes('invalid path') || lower.includes('requested path is invalid')) {
    return `Invalid path specified in request URI. Verify VITE_SUPABASE_URL is set strictly to your project base URL (https://<project-ref>.supabase.co) with no extra path such as /rest/v1 or /auth/v1, then rebuild/restart the app.${metaSuffix}`;
  }
  if (lower.includes('invalid login credentials') || code === 'invalid_credentials') {
    const projectNote = keyInfo.projectMismatch
      ? ` Note: ${keyInfo.warning}`
      : keyInfo.urlProjectRef
        ? ` Active project ref: ${keyInfo.urlProjectRef}. Confirm this matches the project where your user exists and that the password is exact (passwords are case-sensitive).`
        : '';
    return `Invalid login credentials.${metaSuffix} The email or password was rejected by Supabase Auth.${projectNote}`;
  }
  if (lower.includes('email not confirmed') || code === 'email_not_confirmed') {
    return `This user email is not yet confirmed in Supabase Auth.${metaSuffix}`;
  }
  if (lower.includes('jwt') || lower.includes('api key') || lower.includes('invalid api key')) {
    return `Supabase rejected VITE_SUPABASE_ANON_KEY. Double-check your anon/publishable public key from Project Settings → API Keys.${metaSuffix}`;
  }
  if (lower.includes('expired') || lower.includes('otp_expired')) {
    return `This password reset link has expired or has already been used. Please request a new reset email.${metaSuffix}`;
  }
  if (lower.includes('same_password') || lower.includes('different from the old')) {
    return 'Please choose a new password that is different from your previous password.';
  }
  return `${msg}${metaSuffix}`;
}

export const SUPABASE_ENV_STATUS = {
  hasUrl: urlInfo.rawPresent,
  hasAnonKey: Boolean(supabaseAnonKey),
  validUrlFormat: urlInfo.valid,
  isDashboardUrl: urlInfo.isDashboardUrl,
  hadExtraPath: urlInfo.hadExtraPath,
  urlError: urlInfo.error,
  suggestedApiUrl: urlInfo.suggestedApiUrl,
  normalizedOrigin: urlInfo.valid ? supabaseUrl : '',
  urlProjectRef: keyInfo.urlProjectRef,
  keyType: keyInfo.keyType,
  keyProjectRef: keyInfo.keyProjectRef,
  projectMatch: keyInfo.projectMatch,
  projectMismatch: keyInfo.projectMismatch,
  isSecretKey: keyInfo.isSecretKey,
  projectWarning: keyInfo.warning,
  configured: isSupabaseConfigured,
};

export interface ConnectionCheckResult {
  configured: boolean;
  reachable: boolean;
  authReachable: boolean;
  emailAuthEnabled: boolean | null;
  authStatus: number | null;
  schemaReady: boolean;
  checkedAt: string;
  message: string;
  missingTables?: string[];
}

const REQUIRED_PUBLIC_CHECKS = ['departments', 'programs', 'program_combinations', 'notices', 'events'] as const;

export async function checkSupabaseConnection(): Promise<ConnectionCheckResult> {
  const checkedAt = new Date().toISOString();

  if (urlInfo.error) {
    return {
      configured: false,
      reachable: false,
      authReachable: false,
      emailAuthEnabled: null,
      authStatus: null,
      schemaReady: false,
      checkedAt,
      message: urlInfo.error,
    };
  }

  if (keyInfo.isSecretKey) {
    return {
      configured: false,
      reachable: false,
      authReachable: false,
      emailAuthEnabled: null,
      authStatus: null,
      schemaReady: false,
      checkedAt,
      message: keyInfo.warning || 'A privileged secret key must not be used in the browser.',
    };
  }

  const sb = getSupabaseClient();
  if (!sb) {
    return {
      configured: false,
      reachable: false,
      authReachable: false,
      emailAuthEnabled: null,
      authStatus: null,
      schemaReady: false,
      checkedAt,
      message:
        'VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is missing or invalid in the running app bundle.',
    };
  }

  if (keyInfo.projectMismatch) {
    return {
      configured: true,
      reachable: false,
      authReachable: false,
      emailAuthEnabled: null,
      authStatus: null,
      schemaReady: false,
      checkedAt,
      message:
        keyInfo.warning ||
        'VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY appear to belong to different Supabase projects.',
    };
  }

  // Probe Supabase GoTrue Auth endpoint directly (uses only public anon/publishable key)
  let authReachable = false;
  let authStatus: number | null = null;
  let emailAuthEnabled: boolean | null = null;
  try {
    const resp = await fetch(`${supabaseUrl}/auth/v1/settings`, {
      method: 'GET',
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
      },
    });
    authStatus = resp.status;
    if (resp.ok) {
      authReachable = true;
      const body = (await resp.json()) as { external?: { email?: boolean }; disable_signup?: boolean };
      if (body && body.external && typeof body.external.email === 'boolean') {
        emailAuthEnabled = body.external.email;
      }
    } else if (resp.status === 401 || resp.status === 403) {
      return {
        configured: true,
        reachable: true,
        authReachable: false,
        emailAuthEnabled: null,
        authStatus,
        schemaReady: false,
        checkedAt,
        message: `Supabase Auth rejected VITE_SUPABASE_ANON_KEY (HTTP ${resp.status}). Confirm the key belongs to project "${keyInfo.urlProjectRef || supabaseUrl}".`,
      };
    } else if (resp.status === 404) {
      return {
        configured: true,
        reachable: true,
        authReachable: false,
        emailAuthEnabled: null,
        authStatus,
        schemaReady: false,
        checkedAt,
        message: formatSupabaseErrorMessage('Invalid path specified in request URI', undefined, resp.status),
      };
    }
  } catch {
    return {
      configured: true,
      reachable: false,
      authReachable: false,
      emailAuthEnabled: null,
      authStatus: null,
      schemaReady: false,
      checkedAt,
      message: 'Could not reach Supabase Auth endpoint. Verify VITE_SUPABASE_URL and network access.',
    };
  }

  const missing: string[] = [];
  let reached = authReachable;

  for (const table of REQUIRED_PUBLIC_CHECKS) {
    const { error } = await sb.from(table).select('id').limit(1);
    if (!error) {
      reached = true;
      continue;
    }
    const lowerMsg = (error.message || '').toLowerCase();
    if (error.code === '42P01' || error.code === 'PGRST205') {
      reached = true;
      missing.push(table);
    } else if (lowerMsg.includes('invalid path') || lowerMsg.includes('requested path is invalid')) {
      return {
        configured: true,
        reachable: true,
        authReachable,
        emailAuthEnabled,
        authStatus,
        schemaReady: false,
        checkedAt,
        message: formatSupabaseErrorMessage(error.message, error.code),
      };
    } else if (
      lowerMsg.includes('jwt') ||
      lowerMsg.includes('api key') ||
      error.code === '401'
    ) {
      return {
        configured: true,
        reachable: true,
        authReachable,
        emailAuthEnabled,
        authStatus,
        schemaReady: false,
        checkedAt,
        message: 'Supabase responded, but rejected VITE_SUPABASE_ANON_KEY. Double-check your anon/publishable public key.',
      };
    } else if (lowerMsg.includes('fetch') || lowerMsg.includes('network')) {
      return {
        configured: true,
        reachable: false,
        authReachable,
        emailAuthEnabled,
        authStatus,
        schemaReady: false,
        checkedAt,
        message: 'Could not reach Supabase URL. Verify VITE_SUPABASE_URL and network access.',
      };
    } else {
      reached = true;
    }
  }

  if (missing.length > 0) {
    return {
      configured: true,
      reachable: reached,
      authReachable,
      emailAuthEnabled,
      authStatus,
      schemaReady: false,
      checkedAt,
      missingTables: missing,
      message: `Auth API & database reachable, but migration not yet executed (missing: ${missing.join(', ')}). Run supabase/migrations/001_init_cms.sql in the SQL Editor.`,
    };
  }

  if (emailAuthEnabled === false) {
    return {
      configured: true,
      reachable: true,
      authReachable,
      emailAuthEnabled,
      authStatus,
      schemaReady: true,
      checkedAt,
      message:
        'Database & schema verified, but the Email auth provider is disabled in Supabase Dashboard → Authentication → Providers.',
    };
  }

  return {
    configured: true,
    reachable: true,
    authReachable,
    emailAuthEnabled,
    authStatus,
    schemaReady: true,
    checkedAt,
    message: urlInfo.hadExtraPath
      ? `Supabase Auth & database connected (normalized VITE_SUPABASE_URL to ${supabaseUrl}) and all core schema tables verified.`
      : 'Supabase Auth & database connected and all core schema tables verified.',
  };
}
