import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Typography,
} from '@mui/material';
import BookmarkAddIcon from '@mui/icons-material/BookmarkAdd';
import BookmarkRemoveIcon from '@mui/icons-material/BookmarkRemove';
import { useNavigate, useParams } from 'react-router-dom';
import {
  fetchMangaChapters,
  fetchMangaDetails,
  setMangaInLibrary,
} from '@/api/manga';
import { resolveImageUrl } from '@/api/storage';
import { MainLayout, TopBar } from '@/components/Layout';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateViews';
import type { Chapter, Manga } from '@/types';

export function MangaDetailPage() {
  const { id } = useParams();
  const mangaId = Number(id);
  const navigate = useNavigate();
  const [manga, setManga] = useState<Manga | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingLibrary, setUpdatingLibrary] = useState(false);

  useEffect(() => {
    if (!mangaId) return;

    Promise.all([fetchMangaDetails(mangaId), fetchMangaChapters(mangaId)])
      .then(([details, chapterList]) => {
        setManga(details);
        setChapters(chapterList);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load manga'))
      .finally(() => setLoading(false));
  }, [mangaId]);

  const toggleLibrary = async () => {
    if (!manga) return;
    setUpdatingLibrary(true);
    try {
      const next = !manga.inLibrary;
      await setMangaInLibrary(manga.id, next);
      setManga({ ...manga, inLibrary: next });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update library');
    } finally {
      setUpdatingLibrary(false);
    }
  };

  const startReading = () => {
    const unread = chapters.find((chapter) => !chapter.isRead);
    const target = unread ?? chapters[0];
    if (target) navigate(`/read/${target.id}`);
  };

  return (
    <MainLayout hideBottomNav>
      <TopBar title={manga?.title ?? 'Manga'} showBack />
      {loading ? <LoadingState /> : null}
      {!loading && error ? <ErrorState message={error} /> : null}

      {!loading && manga ? (
        <Box sx={{ pb: 4 }}>
          <Box sx={{ display: 'flex', gap: 2, p: 2 }}>
            <Box
              component="img"
              src={resolveImageUrl(manga.thumbnailUrl)}
              alt={manga.title}
              sx={{
                width: 120,
                borderRadius: 3,
                aspectRatio: '2 / 3',
                objectFit: 'cover',
              }}
            />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                {manga.title}
              </Typography>
              {manga.author ? (
                <Typography variant="body2" color="text.secondary">
                  {manga.author}
                </Typography>
              ) : null}
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                {manga.status ? <Chip size="small" label={manga.status} /> : null}
                {(manga.genre ?? []).slice(0, 3).map((genre) => (
                  <Chip key={genre} size="small" variant="outlined" label={genre} />
                ))}
              </Box>
              <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                <Button variant="contained" onClick={startReading} disabled={chapters.length === 0}>
                  Read
                </Button>
                <IconButton
                  color="primary"
                  onClick={toggleLibrary}
                  disabled={updatingLibrary}
                  aria-label={manga.inLibrary ? 'Remove from favorites' : 'Add to favorites'}
                >
                  {manga.inLibrary ? <BookmarkRemoveIcon /> : <BookmarkAddIcon />}
                </IconButton>
              </Box>
            </Box>
          </Box>

          {manga.description ? (
            <Typography variant="body2" color="text.secondary" sx={{ px: 2, mb: 2 }}>
              {manga.description.replace(/<[^>]+>/g, '')}
            </Typography>
          ) : null}

          <Divider sx={{ mb: 1 }} />
          <Typography variant="subtitle1" fontWeight={700} sx={{ px: 2, py: 1 }}>
            Chapters ({chapters.length})
          </Typography>

          {chapters.length === 0 ? (
            <EmptyState title="No chapters" subtitle="Try refreshing from the server settings." />
          ) : (
            <List sx={{ px: 1 }}>
              {chapters.map((chapter) => (
                <ListItemButton
                  key={chapter.id}
                  onClick={() => navigate(`/read/${chapter.id}`)}
                  sx={{ borderRadius: 3, mb: 0.5 }}
                >
                  <ListItemText
                    primary={`Ch. ${chapter.chapterNumber} — ${chapter.name}`}
                    secondary={chapter.scanlator || undefined}
                  />
                  {!chapter.isRead ? (
                    <Chip label="Unread" size="small" color="primary" sx={{ ml: 1 }} />
                  ) : null}
                </ListItemButton>
              ))}
            </List>
          )}
        </Box>
      ) : null}
    </MainLayout>
  );
}
