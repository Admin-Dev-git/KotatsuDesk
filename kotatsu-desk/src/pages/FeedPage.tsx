import { useEffect, useState } from 'react';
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
import { fetchUpdateFeed } from '@/api/manga';
import { resolveImageUrl } from '@/api/storage';
import { BottomNav } from '@/components/BottomNav';
import { MainLayout, TopBar } from '@/components/Layout';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateViews';
import type { Chapter } from '@/types';

export function FeedPage() {
  const navigate = useNavigate();
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUpdateFeed()
      .then(setChapters)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load feed'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <MainLayout bottomNav={<BottomNav />}>
      <TopBar title="Feed" />
      {loading ? <LoadingState /> : null}
      {!loading && error ? <ErrorState message={error} /> : null}
      {!loading && !error && chapters.length === 0 ? (
        <EmptyState
          title="No updates"
          subtitle="Add manga to favorites and run library updates on the server."
        />
      ) : null}
      {!loading && !error && chapters.length > 0 ? (
        <List sx={{ px: 1 }}>
          {chapters.map((chapter) => (
            <ListItemButton
              key={chapter.id}
              onClick={() => navigate(`/manga/${chapter.mangaId}`)}
              sx={{ borderRadius: 3, mb: 0.5 }}
            >
              <Avatar
                variant="rounded"
                src={resolveImageUrl(chapter.manga?.thumbnailUrl)}
                sx={{ width: 52, height: 72, mr: 2 }}
              />
              <ListItemText
                primary={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography fontWeight={600} noWrap sx={{ flex: 1 }}>
                      {chapter.manga?.title ?? 'Unknown manga'}
                    </Typography>
                    {!chapter.isRead ? <Chip label="New" size="small" color="primary" /> : null}
                  </Box>
                }
                secondary={`Ch. ${chapter.chapterNumber} — ${chapter.name}`}
              />
            </ListItemButton>
          ))}
        </List>
      ) : null}
    </MainLayout>
  );
}
