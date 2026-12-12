import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createApi } from '../api/client';
import type { User } from '../api/types';
import {
  clearSession,
  loadSession,
  saveSession,
  type StoredSession,
} from './authStorage';

export type ApiClient = ReturnType<typeof createApi>;

export interface AuthStorage {
  loadSession: () => StoredSession | null;
  saveSession: (session: StoredSession) => void;
  clearSession: () => void;
}

export type ApiProp =
  | ApiClient
  | ((deps: { getToken: () => string | null; onUnauthorized: () => void }) => ApiClient);

export interface AuthContextValue {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  sessionExpired: boolean;
  api: ApiClient;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  dismissSessionExpired: () => void;
}

const defaultStorage: AuthStorage = {
  loadSession: () => loadSession(),
  saveSession,
  clearSession,
};

const AuthContext = createContext<AuthContextValue | null>(null);

export interface AuthProviderProps {
  children: ReactNode;
  api?: ApiProp;
  storage?: AuthStorage;
}

export function AuthProvider({
  children,
  api,
  storage = defaultStorage,
}: AuthProviderProps) {
  const [session, setSession] = useState<StoredSession | null>(() =>
    storage.loadSession()
  );
  const [sessionExpired, setSessionExpired] = useState(false);
  const tokenRef = useRef<string | null>(session?.token ?? null);
  tokenRef.current = session?.token ?? null;

  const handleUnauthorized = useCallback(() => {
    tokenRef.current = null;
    storage.clearSession();
    setSession(null);
    setSessionExpired(true);
  }, [storage]);

  const resolvedApi = useMemo(() => {
    const deps = {
      getToken: () => tokenRef.current,
      onUnauthorized: handleUnauthorized,
    };
    if (typeof api === 'function') {
      return api(deps);
    }
    if (api) {
      return api;
    }
    return createApi(deps);
  }, [api, handleUnauthorized]);

  const login = useCallback(
    async (email: string, password: string) => {
      const response = await resolvedApi.login({ email, password });
      const nextSession: StoredSession = {
        token: response.token,
        user: response.user,
      };
      tokenRef.current = nextSession.token;
      storage.saveSession(nextSession);
      setSession(nextSession);
      setSessionExpired(false);
    },
    [resolvedApi, storage]
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      await resolvedApi.register({ name, email, password });
      await login(email, password);
    },
    [resolvedApi, login]
  );

  const logout = useCallback(() => {
    tokenRef.current = null;
    storage.clearSession();
    setSession(null);
    setSessionExpired(false);
  }, [storage]);

  const dismissSessionExpired = useCallback(() => {
    setSessionExpired(false);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      isAuthenticated: session !== null,
      isAdmin: session?.user.role === 'ADMIN',
      sessionExpired,
      api: resolvedApi,
      login,
      register,
      logout,
      dismissSessionExpired,
    }),
    [session, sessionExpired, resolvedApi, login, register, logout, dismissSessionExpired]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
