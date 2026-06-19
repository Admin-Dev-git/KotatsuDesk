import { useEffect, useMemo, useState } from 'react';
import {
  Avatar,
  Box,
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
    fetchUpdateFeed(100)
      .then(setChapters)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load feed'))
      .finally(() => setLoading(false));
  }, []);

  const groupedChapters = useMemo(() => {
    const groups = new Map<number, { mangaTitle: string; chapters: Chapter[] }>();
    
    for (const ch of chapters) {
      if (!ch.mangaId) continue;
      
      if (!groups.has(ch.mangaId)) {
        groups.set(ch.mangaId, { 
          mangaTitle: ch.manga?.title ?? 'Unknown', 
          chapters: [] 
        });
      }
      groups.get(ch.mangaId)!.chapters.push(ch);
    }
    
    return Array.from(groups.values());
  }, [chapters]);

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
      
      {!loading && !error && groupedChapters.length > 0 ? (
        <Box sx={{ pb: 10 }}>
          {groupedChapters.map((group) => (
            <Box key={group.chapters[0].mangaId} sx={{ mb: 2 }}>
              <Typography 
                variant="subtitle2" 
                sx={{ 
                  px: 2, 
                  py: 1, 
                  color: 'primary.main', 
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  fontSize: '0.75rem',
                  letterSpacing: '0.5px'
                }}
              >
                {group.mangaTitle}
              </Typography>
              <List disablePadding>
                {group.chapters.map((chapter) => (
                  <ListItemButton
                    key={chapter.id}
                    onClick={() => navigate(`/manga/${chapter.mangaId}`)}
                    sx={{ px: 2, py: 1 }}
                  >
                    <Avatar
                      variant="rounded"
                      src={resolveImageUrl(chapter.manga?.thumbnailUrl)}
                      sx={{ width: 56, height: 80, mr: 2, borderRadius: '8px' }}
                    />
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography fontWeight={600} noWrap sx={{ flex: 1, color: '#fff', fontSize: '0.95rem' }}>
                            {chapter.name || `Chapter ${chapter.chapterNumber}`}
                          </Typography>
                          {!chapter.isRead ? (
                            <Box 
                              sx={{ 
                                bgcolor: 'primary.main', 
                                color: '#fff', 
                                borderRadius: '4px', 
                                px: 0.8, 
                                py: 0.2,
                                fontSize: '0.65rem',
                                fontWeight: 700
                              }}
                            >
                              NEW
                            </Box>
                          ) : null}
                        </Box>
                      }
                      secondary={
                        <Typography component="span" variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', mt: 0.5, display: 'block' }}>
                          {chapter.uploadDate ? new Date(chapter.uploadDate).toLocaleDateString() : ''}
                        </Typography>
                      }
                    />
                  </ListItemButton>
                ))}
              </List>
            </Box>
          ))}
        </Box>
      ) : null}
    </MainLayout>
  );
}
