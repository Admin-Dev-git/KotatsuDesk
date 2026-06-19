import { useEffect, useState } from 'react';
import { Fab, Zoom } from '@mui/material';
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

  return (
    <MainLayout bottomNav={<BottomNav />}>
      <TopBar title="Favorites" />
      {loading ? <LoadingState /> : null}
      {!loading && error ? <ErrorState message={error} /> : null}
      {!loading && !error && mangas.length === 0 ? (
        <EmptyState
          title="No favorites yet"
          subtitle="Browse sources in Explore and add manga to your library."
        />
      ) : null}
      {!loading && !error && mangas.length > 0 ? (
        <MangaGrid mangas={mangas} to={(manga) => `/manga/${manga.id}`} />
      ) : null}

      <Zoom in={Boolean(continueReading)}>
        <Fab
          color="primary"
          variant="extended"
          sx={{
            position: 'fixed',
            bottom: 88,
            right: 16,
            zIndex: (theme) => theme.zIndex.speedDial,
          }}
          onClick={() => {
            if (continueReading) {
              navigate(`/read/${continueReading.chapterId}`);
            }
          }}
        >
          <PlayArrowIcon sx={{ mr: 1 }} />
          Continue
        </Fab>
      </Zoom>
    </MainLayout>
  );
}
