const ACCESS_TOKEN_KEY = 'kotatsu-desk.accessToken';
const REFRESH_TOKEN_KEY = 'kotatsu-desk.refreshToken';
const THEME_KEY = 'kotatsu-desk.theme';
const READER_SETTINGS_KEY = 'kotatsu-desk.readerSettings';

export const storage = {
  getAccessToken: () => localStorage.getItem(ACCESS_TOKEN_KEY),
  setAccessToken: (token: string) => localStorage.setItem(ACCESS_TOKEN_KEY, token),
  getRefreshToken: () => localStorage.getItem(REFRESH_TOKEN_KEY),
  setRefreshToken: (token: string) => localStorage.setItem(REFRESH_TOKEN_KEY, token),
  clearAuth: () => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  },
  getTheme: (): 'light' | 'dark' => {
    const value = localStorage.getItem(THEME_KEY);
    return value === 'dark' ? 'dark' : 'light';
  },
  setTheme: (theme: 'light' | 'dark') => localStorage.setItem(THEME_KEY, theme),
  getReaderSettings: <T>(fallback: T): T => {
    try {
      const raw = localStorage.getItem(READER_SETTINGS_KEY);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  },
  setReaderSettings: <T>(settings: T) => {
    localStorage.setItem(READER_SETTINGS_KEY, JSON.stringify(settings));
  },
};

export function resolveUrl(path: string): string {
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  if (path.startsWith('/')) {
    return path;
  }
  return `/${path}`;
}

export function resolveImageUrl(url?: string | null): string {
  if (!url) return '/placeholder-cover.svg';
  return resolveUrl(url);
}
