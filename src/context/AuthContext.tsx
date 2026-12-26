import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { api, setUnauthorizedHandler } from '../services/api';

const ADMIN_HINT_KEY = 'js_admin_session_hint';

function readSessionHint(): boolean {
  try {
    return window.sessionStorage.getItem(ADMIN_HINT_KEY) === '1';
  } catch {
    return false;
  }
}

function writeSessionHint(active: boolean): void {
  try {
    if (active) {
      window.sessionStorage.setItem(ADMIN_HINT_KEY, '1');
    } else {
      window.sessionStorage.removeItem(ADMIN_HINT_KEY);
    }
  } catch {
    // Ignore restricted storage errors
  }
}

function isOnAdminPath(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.pathname.startsWith('/admin');
}

export interface AdminUser {
  id: string;
  email: string;
  displayName: string;
  role: 'admin';
}

interface AuthContextValue {
  isAuthenticated: boolean;
  isLoading: boolean;
  hasCheckedSession: boolean;
  adminUser: AdminUser | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  ensureSessionChecked: () => void;
  setAdminUser: (user: AdminUser | null) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const shouldCheckInitially = isOnAdminPath() || readSessionHint();

  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(shouldCheckInitially);
  const [hasCheckedSession, setHasCheckedSession] = useState(false);
  const inFlightRef = useRef<Promise<void> | null>(null);

  const refreshSession = useCallback(async () => {
    if (inFlightRef.current) {
      return inFlightRef.current;
    }

    setIsLoading(true);
    const task = (async () => {
      try {
        const response = await api.auth.me();
        setAdminUser(response.admin);
        writeSessionHint(true);
      } catch {
        setAdminUser(null);
        writeSessionHint(false);
      } finally {
        setHasCheckedSession(true);
        setIsLoading(false);
        inFlightRef.current = null;
      }
    })();

    inFlightRef.current = task;
    return task;
  }, []);

  const ensureSessionChecked = useCallback(() => {
    if (!hasCheckedSession && !inFlightRef.current) {
      void refreshSession();
    }
  }, [hasCheckedSession, refreshSession]);

  // Only check /auth/me on initial mount if user is on /admin* or had an active session hint
  useEffect(() => {
    if (shouldCheckInitially) {
      void refreshSession();
    }
  }, [shouldCheckInitially, refreshSession]);

  // Clear local auth state automatically if any protected /admin/* request returns 401
  useEffect(() => {
    setUnauthorizedHandler(() => {
      writeSessionHint(false);
      setAdminUser(null);
      setHasCheckedSession(true);
      setIsLoading(false);
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const response = await api.auth.login(email, password);
    writeSessionHint(true);
    setAdminUser(response.admin);
    setHasCheckedSession(true);
    setIsLoading(false);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.auth.logout();
    } finally {
      writeSessionHint(false);
      setAdminUser(null);
      setHasCheckedSession(true);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      isAuthenticated: adminUser !== null,
      isLoading,
      hasCheckedSession,
      adminUser,
      login,
      logout,
      refreshSession,
      ensureSessionChecked,
      setAdminUser,
    }),
    [
      adminUser,
      isLoading,
      hasCheckedSession,
      login,
      logout,
      refreshSession,
      ensureSessionChecked,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

/**
 * Route guard for /admin/* routes.
 * Waits for GET /api/v1/auth/me check, then redirects unauthenticated visitors to /admin/login.
 */
export function RequireAdminAuth() {
  const { isAuthenticated, isLoading, hasCheckedSession, ensureSessionChecked } =
    useAuth();
  const location = useLocation();

  useEffect(() => {
    ensureSessionChecked();
  }, [ensureSessionChecked]);

  if (isLoading || (!hasCheckedSession && !isAuthenticated)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream text-brown">
        <div className="inline-flex items-center gap-2.5 rounded-lg border border-saffron/30 bg-surface px-5 py-3 text-sm font-medium text-brown">
          <Loader2 className="h-4 w-4 animate-spin text-maroon" aria-hidden="true" />
          <span>Verifying session...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  return <Outlet />;
}
