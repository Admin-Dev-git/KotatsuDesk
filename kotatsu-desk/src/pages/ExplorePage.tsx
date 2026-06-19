import { useEffect, useMemo, useState } from 'react';
import {
  Avatar,
  Box,
  Typography,
  Select,
  MenuItem,
  FormControl,
} from '@mui/material';
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined';
import BookmarkBorderOutlinedIcon from '@mui/icons-material/BookmarkBorderOutlined';
import ShuffleIcon from '@mui/icons-material/Shuffle';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import { useNavigate } from 'react-router-dom';
import { browseSourceManga, fetchSources, searchSourceManga } from '@/api/manga';
import { resolveImageUrl } from '@/api/storage';
import { BottomNav } from '@/components/BottomNav';
import { MainLayout, TopBar } from '@/components/Layout';
import { MangaGrid } from '@/components/MangaGrid';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateViews';
import type { Manga, Source } from '@/types';

function ActionButton({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <Box
      sx={{
        bgcolor: 'rgba(255,255,255,0.06)',
        borderRadius: '12px',
        py: 1.5,
        px: 2,
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        cursor: 'pointer',
        transition: 'background 0.2s',
        '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' },
      }}
    >
      <Box sx={{ color: 'rgba(255,255,255,0.7)', display: 'flex' }}>{icon}</Box>
      <Typography variant="body2" sx={{ fontWeight: 600, color: '#fff' }}>
        {label}
      </Typography>
    </Box>
  );
}

export function ExplorePage() {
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
        searchPlaceholder={selectedSource ? 'Search this source…' : 'Search manga…'}
      />

      {loading ? <LoadingState /> : null}
      {!loading && error ? <ErrorState message={error} /> : null}

      {!loading && !selectedSource ? (
        <Box sx={{ pb: 10 }}>
          {filteredSources.length === 0 && !query ? (
            <EmptyState
              title="No sources installed"
              subtitle="Install Tachiyomi extensions in Settings, then come back here."
            />
          ) : (
            <>
              {/* Kotatsu Top Actions Grid */}
              {!query && (
                <Box sx={{ p: 2, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
                  <ActionButton icon={<FolderOutlinedIcon />} label="Local storage" />
                  <ActionButton icon={<BookmarkBorderOutlinedIcon />} label="Bookmarks" />
                  <ActionButton icon={<ShuffleIcon />} label="Random" />
                  <ActionButton icon={<DownloadOutlinedIcon />} label="Downloads" />
                </Box>
              )}

              {/* Source preset dropdown */}
              {!query && (
                <Box sx={{ px: 2, pb: 2 }}>
                  <FormControl fullWidth size="small">
                    <Select
                      defaultValue="all"
                      sx={{
                        borderRadius: '12px',
                        bgcolor: 'rgba(255,255,255,0.04)',
                        '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.1)' },
                        '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.2)' },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#FF6D00' },
                        color: '#fff'
                      }}
                    >
                      <MenuItem value="all">All extensions</MenuItem>
                      <MenuItem value="pinned">Pinned only</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
              )}

              {/* Manga Sources Grid */}
              <Box sx={{ px: 2, pb: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1.1rem' }}>Manga sources</Typography>
                <Typography variant="body2" sx={{ color: 'primary.main', fontWeight: 600, cursor: 'pointer' }}>Catalog</Typography>
              </Box>

              <Box sx={{ px: 2, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 2 }}>
                {filteredSources.map((source) => (
                  <Box
                    key={source.id}
                    onClick={() => openSource(source)}
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 1,
                      cursor: 'pointer',
                    }}
                  >
                    <Box sx={{ position: 'relative' }}>
                      <Avatar
                        src={resolveImageUrl(source.iconUrl)}
                        variant="rounded"
                        sx={{ 
                          width: 64, 
                          height: 64, 
                          borderRadius: '16px',
                          bgcolor: 'rgba(255,255,255,0.06)',
                          p: 1
                        }}
                      >
                        {source.displayName.slice(0, 1)}
                      </Avatar>
                      {source.isNsfw && (
                        <Box sx={{ position: 'absolute', top: -4, right: -4, bgcolor: '#d32f2f', borderRadius: '50%', p: 0.2 }}>
                          <Typography variant="caption" sx={{ fontSize: '0.6rem', fontWeight: 700, px: 0.5 }}>18+</Typography>
                        </Box>
                      )}
                    </Box>
                    <Typography 
                      variant="caption" 
                      align="center"
                      sx={{ 
                        fontWeight: 500, 
                        lineHeight: 1.2,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {source.displayName}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </>
          )}
        </Box>
      ) : null}

      {/* Browsing a specific source */}
      {selectedSource ? (
        <Box sx={{ pb: 8 }}>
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
        </Box>
      ) : null}
    </MainLayout>
  );
}
