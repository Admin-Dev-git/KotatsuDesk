import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { getServerAbout, login as apiLogin, logout as apiLogout } from '@/api/client';
import { storage } from '@/api/storage';

interface AuthContextValue {
  isAuthenticated: boolean;
  isLoading: boolean;
  authRequired: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(Boolean(storage.getAccessToken()));
  const [isLoading, setIsLoading] = useState(true);
  const [authRequired, setAuthRequired] = useState(true);

  useEffect(() => {
    getServerAbout()
      .then((about) => {
        const requiresAuth = about.authMode !== 'NONE';
        setAuthRequired(requiresAuth);

        if (!requiresAuth) {
          setIsAuthenticated(true);
        }
      })
      .catch(() => {
        setAuthRequired(true);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    await apiLogin(username, password);
    setIsAuthenticated(true);
  }, []);

  const logout = useCallback(() => {
    apiLogout();
    setIsAuthenticated(false);
  }, []);

  const value = useMemo(
    () => ({ isAuthenticated, isLoading, authRequired, login, logout }),
    [isAuthenticated, isLoading, authRequired, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
