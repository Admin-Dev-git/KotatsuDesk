import { useEffect, useMemo, useState } from 'react';
import { Box, Chip, Fab, Tabs, Tab } from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { useNavigate } from 'react-router-dom';
import { fetchLibraryManga, getContinueReading } from '@/api/manga';
import { BottomNav } from '@/components/BottomNav';
import { MainLayout, TopBar } from '@/components/Layout';
import { MangaGrid } from '@/components/MangaGrid';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateViews';
import type { Manga } from '@/types';

export function FavoritesPage() {
  const navigate = useNavigate();
  const [mangas, setMangas] = useState<Manga[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState(0);
  
  // Filters
  const [filterNew, setFilterNew] = useState(false);
  const [filterCompleted, setFilterCompleted] = useState(false);

  const [continueReading, setContinueReading] = useState<{
    manga: Manga;
    chapterId: number;
  } | null>(null);

  useEffect(() => {
    Promise.all([fetchLibraryManga(), getContinueReading()])
      .then(([library, continueItem]) => {
        setMangas(library);
        if (continueItem) {
          setContinueReading({
            manga: continueItem.manga,
            chapterId: continueItem.chapter.id,
          });
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load library'))
      .finally(() => setLoading(false));
  }, []);

  const filteredMangas = useMemo(() => {
    let result = mangas;
    
    // Search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(m => m.title.toLowerCase().includes(q));
    }
    
    // Chip Filters
    if (filterNew) {
      result = result.filter(m => (m.unreadCount ?? 0) > 0);
    }
    if (filterCompleted) {
      result = result.filter(m => m.status === 'COMPLETED' || m.status === 'Completed');
    }

    return result;
  }, [mangas, searchQuery, filterNew, filterCompleted]);

  return (
    <MainLayout bottomNav={<BottomNav />}>
      <TopBar 
        title="Favorites" 
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search favorites…"
      />

      {/* Kotatsu Tabs */}
      <Tabs 
        value={activeTab} 
        onChange={(_, v) => setActiveTab(v)}
        sx={{ 
          px: 2, 
          minHeight: 40,
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          '& .MuiTab-root': { 
            textTransform: 'none', 
            fontWeight: 600, 
            color: 'rgba(255,255,255,0.5)',
            minHeight: 40,
            py: 1,
            fontSize: '0.95rem'
          }, 
          '& .Mui-selected': { color: '#fff !important' }, 
          '& .MuiTabs-indicator': { backgroundColor: '#FF6D00' } 
        }}
      >
        <Tab label="All favorites" />
        <Tab label="Read later" />
      </Tabs>

      {/* Kotatsu Filter Chips */}
      <Box sx={{ px: 2, py: 1.5, display: 'flex', gap: 1, overflowX: 'auto', '&::-webkit-scrollbar': { display: 'none' } }}>
        <Chip
          label="On device"
          variant="outlined"
          sx={{
            borderColor: 'rgba(255,255,255,0.2)',
            color: 'rgba(255,255,255,0.8)',
            borderRadius: '16px',
            '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' }
          }}
        />
        <Chip
          label="New chapters"
          variant={filterNew ? "filled" : "outlined"}
          onClick={() => setFilterNew(!filterNew)}
          sx={{
            borderColor: filterNew ? 'transparent' : 'rgba(255,255,255,0.2)',
            bgcolor: filterNew ? 'rgba(255,109,0,0.15)' : 'transparent',
            color: filterNew ? '#FF6D00' : 'rgba(255,255,255,0.8)',
            borderRadius: '16px',
            fontWeight: filterNew ? 600 : 400,
            '&:hover': { bgcolor: filterNew ? 'rgba(255,109,0,0.25)' : 'rgba(255,255,255,0.08)' }
          }}
        />
        <Chip
          label="Completed"
          variant={filterCompleted ? "filled" : "outlined"}
          onClick={() => setFilterCompleted(!filterCompleted)}
          sx={{
            borderColor: filterCompleted ? 'transparent' : 'rgba(255,255,255,0.2)',
            bgcolor: filterCompleted ? 'rgba(255,109,0,0.15)' : 'transparent',
            color: filterCompleted ? '#FF6D00' : 'rgba(255,255,255,0.8)',
            borderRadius: '16px',
            fontWeight: filterCompleted ? 600 : 400,
            '&:hover': { bgcolor: filterCompleted ? 'rgba(255,109,0,0.25)' : 'rgba(255,255,255,0.08)' }
          }}
        />
      </Box>

      {loading ? <LoadingState /> : null}
      {!loading && error ? <ErrorState message={error} /> : null}
      
      {!loading && !error && mangas.length === 0 ? (
        <EmptyState
          title="No favorites yet"
          subtitle="Browse sources in Explore and add manga to your library."
        />
      ) : null}

      {!loading && !error && mangas.length > 0 && filteredMangas.length === 0 ? (
        <EmptyState title="No matches found" subtitle="Try adjusting your search or filters." />
      ) : null}

      {!loading && !error && filteredMangas.length > 0 ? (
        <Box sx={{ pb: 10 }}>
          <MangaGrid mangas={filteredMangas} to={(manga) => `/manga/${manga.id}`} />
        </Box>
      ) : null}

      {/* Kotatsu Continue FAB */}
      {continueReading && !loading && !error ? (
        <Fab
          variant="extended"
          sx={{
            position: 'fixed',
            bottom: 96,
            right: 16,
            bgcolor: 'rgba(255,109,0,0.15)',
            color: '#FF6D00',
            boxShadow: 'none',
            borderRadius: '16px',
            textTransform: 'none',
            fontWeight: 600,
            '&:hover': {
              bgcolor: 'rgba(255,109,0,0.25)',
              boxShadow: 'none',
            }
          }}
          onClick={() => navigate(`/read/${continueReading.chapterId}`)}
        >
          <PlayArrowIcon sx={{ mr: 1 }} />
          Continue
        </Fab>
      ) : null}
    </MainLayout>
  );
}
