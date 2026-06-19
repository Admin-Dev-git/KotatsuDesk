import { useEffect, useState } from 'react';
import {
  Avatar,
  Box,
  List,
  ListItemButton,
  ListItemText,
  Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { fetchHistoryChapters } from '@/api/manga';
import { resolveImageUrl } from '@/api/storage';
import { BottomNav } from '@/components/BottomNav';
import { MainLayout, TopBar } from '@/components/Layout';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateViews';
import type { Chapter } from '@/types';

function formatDate(timestamp?: number) {
  if (!timestamp) return '';
  return new Date(timestamp).toLocaleString();
}

export function HistoryPage() {
  const navigate = useNavigate();
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchHistoryChapters()
      .then(setChapters)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load history'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <MainLayout bottomNav={<BottomNav />}>
      <TopBar title="History" />
      {loading ? <LoadingState /> : null}
      {!loading && error ? <ErrorState message={error} /> : null}
      {!loading && !error && chapters.length === 0 ? (
        <EmptyState title="No reading history" subtitle="Chapters you read will appear here." />
      ) : null}
      {!loading && !error && chapters.length > 0 ? (
        <List sx={{ px: 1 }}>
          {chapters.map((chapter) => (
            <ListItemButton
              key={chapter.id}
              onClick={() => navigate(`/read/${chapter.id}`)}
              sx={{ borderRadius: 3, mb: 0.5 }}
            >
              <Avatar
                variant="rounded"
                src={resolveImageUrl(chapter.manga?.thumbnailUrl)}
                sx={{ width: 52, height: 72, mr: 2 }}
              />
              <ListItemText
                primary={
                  <Typography fontWeight={600} noWrap>
                    {chapter.manga?.title ?? 'Unknown manga'}
                  </Typography>
                }
                secondary={
                  <>
                    <Typography component="span" variant="body2" display="block">
                      Ch. {chapter.chapterNumber} — {chapter.name}
                    </Typography>
                    <Typography component="span" variant="caption" color="text.secondary">
                      {formatDate(chapter.lastReadAt)}
                    </Typography>
                  </>
                }
              />
            </ListItemButton>
          ))}
        </List>
      ) : null}
    </MainLayout>
  );
}
