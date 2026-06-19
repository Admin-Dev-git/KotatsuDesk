import { useEffect, useMemo, useState } from 'react';
import {
  Avatar,
  Box,
  Chip,
  List,
  ListItemButton,
  ListItemText,
  Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { browseSourceManga, fetchSources, searchSourceManga } from '@/api/manga';
import { resolveImageUrl } from '@/api/storage';
import { BottomNav } from '@/components/BottomNav';
import { MainLayout, TopBar } from '@/components/Layout';
import { MangaGrid } from '@/components/MangaGrid';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateViews';
import type { Manga, Source } from '@/types';

export function ExplorePage() {
  const navigate = useNavigate();
  const [sources, setSources] = useState<Source[]>([]);
  const [selectedSource, setSelectedSource] = useState<Source | null>(null);
  const [results, setResults] = useState<Manga[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSources()
      .then(setSources)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load sources'))
      .finally(() => setLoading(false));
  }, []);

  const filteredSources = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return sources;
    return sources.filter(
      (source) =>
        source.displayName.toLowerCase().includes(normalized) ||
        source.name.toLowerCase().includes(normalized),
    );
  }, [query, sources]);

  const runSearch = async (source: Source, searchQuery: string) => {
    setSearching(true);
    setError('');
    try {
      const response = searchQuery.trim()
        ? await searchSourceManga(source.id, searchQuery.trim())
        : await browseSourceManga(source.id);
      setResults(response.mangas);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  const openSource = async (source: Source) => {
    setSelectedSource(source);
    setQuery('');
    await runSearch(source, '');
  };

  return (
    <MainLayout bottomNav={<BottomNav />}>
      <TopBar
        title={selectedSource ? selectedSource.displayName : 'Explore'}
        showBack={Boolean(selectedSource)}
        onBack={() => {
          setSelectedSource(null);
          setResults([]);
          setQuery('');
        }}
        searchValue={query}
        onSearchChange={setQuery}
        searchPlaceholder={selectedSource ? 'Search this source…' : 'Filter sources…'}
      />

      {loading ? <LoadingState /> : null}
      {!loading && error ? <ErrorState message={error} /> : null}

      {!loading && !selectedSource ? (
        <>
          {filteredSources.length === 0 ? (
            <EmptyState
              title="No sources installed"
              subtitle="Install Tachiyomi extensions in Settings, then come back here."
            />
          ) : (
            <List sx={{ px: 1 }}>
              {filteredSources.map((source) => (
                <ListItemButton
                  key={source.id}
                  onClick={() => openSource(source)}
                  sx={{ borderRadius: 3, mb: 0.5 }}
                >
                  <Avatar
                    src={resolveImageUrl(source.iconUrl)}
                    sx={{ width: 40, height: 40, mr: 2 }}
                  >
                    {source.displayName.slice(0, 1)}
                  </Avatar>
                  <ListItemText
                    primary={source.displayName}
                    secondary={
                      <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                        <Chip label={source.lang.toUpperCase()} size="small" />
                        {source.isNsfw ? <Chip label="18+" size="small" color="warning" /> : null}
                      </Box>
                    }
                  />
                </ListItemButton>
              ))}
            </List>
          )}
        </>
      ) : null}

      {selectedSource ? (
        <>
          {searching ? <LoadingState label="Searching…" /> : null}
          {!searching && results.length === 0 ? (
            <EmptyState title="No results" subtitle="Try another search term." />
          ) : null}
          {!searching && results.length > 0 ? (
            <MangaGrid
              mangas={results}
              to={(manga) => `/manga/${manga.id}?source=${selectedSource.id}`}
            />
          ) : null}
          {!searching ? (
            <Box sx={{ px: 2, pb: 2 }}>
              <Typography
                component="button"
                onClick={() => runSearch(selectedSource, query)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#FF6D00',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                Search / refresh results
              </Typography>
            </Box>
          ) : null}
        </>
      ) : null}
    </MainLayout>
  );
}
