import { graphqlRequest } from './client';
import type { Category, Chapter, Extension, Manga, Source } from '@/types';

export async function fetchLibraryManga(first = 100): Promise<Manga[]> {
  const data = await graphqlRequest<{
    mangas: { nodes: Manga[] };
  }>(
    `
      query LibraryManga($first: Int) {
        mangas(
          first: $first
          filter: { inLibrary: { equalTo: true } }
          order: [{ by: IN_LIBRARY_AT, byType: DESC }]
        ) {
          nodes {
            id
            title
            thumbnailUrl
            inLibrary
            sourceId
            unreadCount
            downloadCount
            status
            genre
            source {
              id
              name
              displayName
            }
            firstUnreadChapter {
              id
              chapterNumber
            }
            lastReadChapter {
              id
              lastReadAt
            }
          }
        }
      }
    `,
    { first },
  );

  return data.mangas.nodes;
}

export async function fetchHistoryChapters(first = 50): Promise<Chapter[]> {
  const data = await graphqlRequest<{
    chapters: { nodes: Chapter[] };
  }>(
    `
      query HistoryChapters($first: Int) {
        chapters(
          first: $first
          filter: { lastReadAt: { isNull: false } }
          order: [{ by: LAST_READ_AT, byType: DESC }]
        ) {
          nodes {
            id
            name
            mangaId
            chapterNumber
            sourceOrder
            isRead
            isDownloaded
            lastReadAt
            lastPageRead
            manga {
              id
              title
              thumbnailUrl
              sourceId
            }
          }
        }
      }
    `,
    { first },
  );

  return data.chapters.nodes;
}

export async function fetchUpdateFeed(first = 50): Promise<Chapter[]> {
  const data = await graphqlRequest<{
    chapters: { nodes: Chapter[] };
  }>(
    `
      query UpdateFeed($first: Int) {
        chapters(
          first: $first
          filter: { inLibrary: { equalTo: true }, fetchedAt: { isNull: false } }
          order: [{ by: FETCHED_AT, byType: DESC }]
        ) {
          nodes {
            id
            name
            mangaId
            chapterNumber
            sourceOrder
            isRead
            uploadDate
            manga {
              id
              title
              thumbnailUrl
              unreadCount
            }
          }
        }
      }
    `,
    { first },
  );

  return data.chapters.nodes;
}

export async function fetchSources(): Promise<Source[]> {
  const data = await graphqlRequest<{
    sources: { nodes: Source[] };
  }>(
    `
      query Sources {
        sources {
          nodes {
            id
            name
            displayName
            lang
            iconUrl
            isNsfw
            supportsLatest
          }
        }
      }
    `,
  );

  return data.sources.nodes.filter((source) => !source.id.startsWith('0.'));
}

export async function fetchSourceBrowse(sourceId: string): Promise<Source> {
  const data = await graphqlRequest<{ source: Source }>(
    `
      query SourceBrowse($id: LongString!) {
        source(id: $id) {
          id
          name
          displayName
          lang
          iconUrl
          supportsLatest
          filters {
            ... on CheckBoxFilter {
              type: __typename
              CheckBoxFilterDefault: default
              name
            }
            ... on SelectFilter {
              type: __typename
              SelectFilterDefault: default
              name
              values
            }
            ... on TextFilter {
              type: __typename
              TextFilterDefault: default
              name
            }
            ... on SortFilter {
              type: __typename
              SortFilterDefault: default { ascending index }
              name
              values
            }
            ... on HeaderFilter {
              type: __typename
              name
            }
            ... on TriStateFilter {
              type: __typename
              TriStateFilterDefault: default
              name
            }
          }
        }
      }
    `,
    { id: sourceId },
  );

  return data.source;
}

export async function searchSourceManga(
  sourceId: string,
  query: string,
  page = 1,
): Promise<{ mangas: Manga[]; hasNextPage: boolean }> {
  const data = await graphqlRequest<{
    fetchSourceManga: { mangas: Manga[]; hasNextPage: boolean };
  }>(
    `
      mutation SearchSource($input: FetchSourceMangaInput!) {
        fetchSourceManga(input: $input) {
          hasNextPage
          mangas {
            id
            title
            thumbnailUrl
            inLibrary
            sourceId
          }
        }
      }
    `,
    {
      input: {
        sourceId,
        type: 'SEARCH',
        query,
        page,
      },
    },
  );

  return data.fetchSourceManga;
}

export async function browseSourceManga(
  sourceId: string,
  page = 1,
  filters?: unknown[],
): Promise<{ mangas: Manga[]; hasNextPage: boolean }> {
  const data = await graphqlRequest<{
    fetchSourceManga: { mangas: Manga[]; hasNextPage: boolean };
  }>(
    `
      mutation BrowseSource($input: FetchSourceMangaInput!) {
        fetchSourceManga(input: $input) {
          hasNextPage
          mangas {
            id
            title
            thumbnailUrl
            inLibrary
            sourceId
          }
        }
      }
    `,
    {
      input: {
        sourceId,
        type: 'POPULAR',
        page,
        filters: filters ?? [],
      },
    },
  );

  return data.fetchSourceManga;
}

export async function fetchMangaDetails(mangaId: number): Promise<Manga> {
  const data = await graphqlRequest<{ manga: Manga }>(
    `
      query MangaDetails($id: Int!) {
        manga(id: $id) {
          id
          title
          thumbnailUrl
          inLibrary
          sourceId
          unreadCount
          downloadCount
          status
          genre
          author
          artist
          description
          source {
            id
            name
            displayName
          }
        }
      }
    `,
    { id: mangaId },
  );

  return data.manga;
}

export async function fetchMangaChapters(mangaId: number): Promise<Chapter[]> {
  const data = await graphqlRequest<{ fetchChapters: { chapters: Chapter[] } }>(
    `
      mutation FetchChapters($input: FetchChaptersInput!) {
        fetchChapters(input: $input) {
          chapters {
            id
            name
            mangaId
            chapterNumber
            sourceOrder
            scanlator
            isRead
            isDownloaded
            isBookmarked
            pageCount
            lastPageRead
            uploadDate
          }
        }
      }
    `,
    { input: { mangaId } },
  );

  return data.fetchChapters.chapters.sort((a, b) => b.sourceOrder - a.sourceOrder);
}

export async function fetchChapterPages(chapterId: number): Promise<string[]> {
  const data = await graphqlRequest<{ fetchChapterPages: { pages: string[] } }>(
    `
      mutation FetchChapterPages($input: FetchChapterPagesInput!) {
        fetchChapterPages(input: $input) {
          pages
        }
      }
    `,
    { input: { chapterId } },
  );

  return data.fetchChapterPages.pages;
}

export async function setMangaInLibrary(mangaId: number, inLibrary: boolean): Promise<void> {
  await graphqlRequest(
    `
      mutation UpdateManga($input: UpdateMangaInput!) {
        updateManga(input: $input) {
          manga { id inLibrary }
        }
      }
    `,
    { input: { id: mangaId, patch: { inLibrary: { set: inLibrary } } } },
  );
}

export async function markChapterRead(chapterId: number, isRead: boolean, lastPageRead?: number) {
  await graphqlRequest(
    `
      mutation UpdateChapter($input: UpdateChapterInput!) {
        updateChapter(input: $input) {
          chapter { id isRead lastPageRead }
        }
      }
    `,
    {
      input: {
        id: chapterId,
        patch: {
          isRead: { set: isRead },
          ...(lastPageRead !== undefined ? { lastPageRead: { set: lastPageRead } } : {}),
        },
      },
    },
  );
}

export async function fetchCategories(): Promise<Category[]> {
  const data = await graphqlRequest<{ categories: { nodes: Category[] } }>(
    `
      query Categories {
        categories {
          nodes {
            id
            name
            order
          }
        }
      }
    `,
  );

  return data.categories.nodes;
}

export async function fetchExtensions(): Promise<Extension[]> {
  const data = await graphqlRequest<{ extensions: { nodes: Extension[] } }>(
    `
      query Extensions {
        extensions {
          nodes {
            pkgName
            name
            versionName
            lang
            isInstalled
            hasUpdate
            isObsolete
          }
        }
      }
    `,
  );

  return data.extensions.nodes;
}

export async function installExtension(pkgName: string): Promise<void> {
  await graphqlRequest(
    `
      mutation InstallExtension($pkgName: String!) {
        updateExtension(input: { pkgName: $pkgName, patch: { install: true } }) {
          extension { pkgName isInstalled }
        }
      }
    `,
    { pkgName },
  );
}

export async function getContinueReading(): Promise<{ manga: Manga; chapter: Chapter } | null> {
  const library = await fetchLibraryManga(200);
  const candidates = library
    .filter((manga) => manga.lastReadChapter && manga.firstUnreadChapter)
    .sort((a, b) => (b.lastReadChapter?.lastReadAt ?? 0) - (a.lastReadChapter?.lastReadAt ?? 0));

  const manga = candidates[0];
  if (!manga?.firstUnreadChapter) return null;

  return {
    manga,
    chapter: manga.firstUnreadChapter as Chapter,
  };
}
