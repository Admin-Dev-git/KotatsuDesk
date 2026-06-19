import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

/* ── localStorage keys ── */
const LOCK_ENABLED_KEY = 'kotatsu-desk.lockEnabled';
const LOCK_HASH_KEY = 'kotatsu-desk.lockPasswordHash';

/* ── Simple hash (SHA-256 via SubtleCrypto) ── */
async function hashPassword(plain: string): Promise<string> {
  const data = new TextEncoder().encode(plain);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/* ── Context value ── */
interface AppLockContextValue {
  /** Whether the lock feature is turned on in settings */
  lockEnabled: boolean;
  /** Whether the UI is currently locked (needs password to unlock) */
  isLocked: boolean;
  /** Enable or disable the lock. When enabling, a password must be provided. */
  setLockEnabled: (enabled: boolean, password?: string) => Promise<void>;
  /** Attempt to unlock by providing the password. Returns true on success. */
  unlock: (password: string) => Promise<boolean>;
  /** Change the lock password (requires current password) */
  changePassword: (currentPw: string, newPw: string) => Promise<boolean>;
}

const AppLockContext = createContext<AppLockContextValue | null>(null);

export function AppLockProvider({ children }: { children: ReactNode }) {
  const [lockEnabled, setLockEnabledState] = useState(() => {
    return localStorage.getItem(LOCK_ENABLED_KEY) === 'true';
  });

  const [isLocked, setIsLocked] = useState(() => {
    // If lock is enabled, start locked
    return localStorage.getItem(LOCK_ENABLED_KEY) === 'true';
  });

  /* ── Auto-lock when tab is hidden ── */
  useEffect(() => {
    if (!lockEnabled) return;

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        setIsLocked(true);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [lockEnabled]);

  /* ── Enable / disable lock ── */
  const setLockEnabled = useCallback(async (enabled: boolean, password?: string) => {
    if (enabled) {
      if (!password) throw new Error('Password is required to enable lock');
      const hash = await hashPassword(password);
      localStorage.setItem(LOCK_HASH_KEY, hash);
      localStorage.setItem(LOCK_ENABLED_KEY, 'true');
      setLockEnabledState(true);
      // Don't lock immediately after setting — user just proved they're present
      setIsLocked(false);
    } else {
      localStorage.removeItem(LOCK_HASH_KEY);
      localStorage.setItem(LOCK_ENABLED_KEY, 'false');
      setLockEnabledState(false);
      setIsLocked(false);
    }
  }, []);

  /* ── Unlock ── */
  const unlock = useCallback(async (password: string): Promise<boolean> => {
    const storedHash = localStorage.getItem(LOCK_HASH_KEY);
    if (!storedHash) return false;

    const inputHash = await hashPassword(password);
    if (inputHash === storedHash) {
      setIsLocked(false);
      return true;
    }
    return false;
  }, []);

  /* ── Change password ── */
  const changePassword = useCallback(
    async (currentPw: string, newPw: string): Promise<boolean> => {
      const storedHash = localStorage.getItem(LOCK_HASH_KEY);
      if (!storedHash) return false;

      const currentHash = await hashPassword(currentPw);
      if (currentHash !== storedHash) return false;

      const newHash = await hashPassword(newPw);
      localStorage.setItem(LOCK_HASH_KEY, newHash);
      return true;
    },
    [],
  );

  const value = useMemo(
    () => ({ lockEnabled, isLocked, setLockEnabled, unlock, changePassword }),
    [lockEnabled, isLocked, setLockEnabled, unlock, changePassword],
  );

  return <AppLockContext.Provider value={value}>{children}</AppLockContext.Provider>;
}

export function useAppLock() {
  const context = useContext(AppLockContext);
  if (!context) {
    throw new Error('useAppLock must be used within AppLockProvider');
  }
  return context;
}
