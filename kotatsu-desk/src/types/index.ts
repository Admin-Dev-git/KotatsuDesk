export interface Manga {
  id: number;
  title: string;
  thumbnailUrl?: string | null;
  inLibrary: boolean;
  sourceId: string;
  unreadCount?: number;
  downloadCount?: number;
  status?: string;
  genre?: string[];
  author?: string;
  artist?: string;
  description?: string;
  source?: Source;
  firstUnreadChapter?: Chapter | null;
  lastReadChapter?: Chapter | null;
}

export interface Chapter {
  id: number;
  name: string;
  mangaId: number;
  chapterNumber: number;
  sourceOrder: number;
  scanlator?: string;
  isRead: boolean;
  isDownloaded: boolean;
  isBookmarked: boolean;
  pageCount?: number;
  lastPageRead?: number;
  lastReadAt?: number;
  uploadDate?: number;
  manga?: Manga;
}

export interface Source {
  id: string;
  name: string;
  displayName: string;
  lang: string;
  iconUrl?: string;
  isNsfw?: boolean;
  supportsLatest?: boolean;
  filters?: SourceFilter[];
}

export interface SourceFilter {
  type: string;
  name: string;
  default?: unknown;
  values?: string[];
}

export interface Category {
  id: number;
  name: string;
  order: number;
}

export interface Extension {
  pkgName: string;
  name: string;
  versionName: string;
  lang: string;
  isInstalled: boolean;
  hasUpdate: boolean;
  isObsolete: boolean;
}

export interface PageInfo {
  endCursor?: string;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  startCursor?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export type ReadingMode = 'ltr' | 'rtl' | 'vertical' | 'webtoon';

export interface ReaderSettings {
  mode: ReadingMode;
  fit: 'width' | 'height' | 'original';
  background: string;
}

export interface ServerAbout {
  authMode: string;
  serverVersion: string;
}
