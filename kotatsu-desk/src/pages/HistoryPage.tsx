import { useEffect, useState, useMemo } from 'react';
import {
  Avatar,
  Box,
  Chip,
  Fab,
  List,
  ListItemButton,
  ListItemText,
  Typography,
} from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { useNavigate } from 'react-router-dom';
import { fetchHistoryChapters, getContinueReading } from '@/api/manga';
import { resolveImageUrl } from '@/api/storage';
import { BottomNav } from '@/components/BottomNav';
import { MainLayout, TopBar } from '@/components/Layout';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateViews';
import type { Chapter, Manga } from '@/types';

function formatTime(timestamp?: number) {
  if (!timestamp) return '';
  return new Date(timestamp).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export function HistoryPage() {
  const navigate = useNavigate();
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [continueReading, setContinueReading] = useState<{
    manga: Manga;
    chapterId: number;
  } | null>(null);

  useEffect(() => {
    Promise.all([fetchHistoryChapters(200), getContinueReading()])
      .then(([historyData, continueItem]) => {
        setChapters(historyData);
        if (continueItem) {
          setContinueReading({
            manga: continueItem.manga,
            chapterId: continueItem.chapter.id,
          });
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load history'))
      .finally(() => setLoading(false));
  }, []);

  const groupedChapters = useMemo(() => {
    const groups = new Map<string, Chapter[]>();
    
    const filtered = chapters.filter(ch => 
      !searchQuery || ch.manga?.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    for (const ch of filtered) {
      if (!ch.lastReadAt) continue;
      // Format as "June 11", "May 3", etc.
      const date = new Date(ch.lastReadAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
      if (!groups.has(date)) groups.set(date, []);
      groups.get(date)!.push(ch);
    }
    return Array.from(groups.entries());
  }, [chapters, searchQuery]);

  return (
    <MainLayout bottomNav={<BottomNav />}>
      <TopBar 
        title="History" 
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search history…"
      />

      {/* Kotatsu Filter Chips */}
      <Box sx={{ px: 2, pt: 2, pb: 1, display: 'flex', gap: 1, overflowX: 'auto', '&::-webkit-scrollbar': { display: 'none' } }}>
        {['On device', 'New chapters', 'Completed'].map((label) => (
          <Chip
            key={label}
            label={label}
            variant="outlined"
            onClick={() => {}} // Visual only for now
            sx={{
              borderColor: 'rgba(255,255,255,0.2)',
              color: 'rgba(255,255,255,0.8)',
              borderRadius: '16px',
              '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' }
            }}
          />
        ))}
      </Box>

      {loading ? <LoadingState /> : null}
      {!loading && error ? <ErrorState message={error} /> : null}
      {!loading && !error && chapters.length === 0 ? (
        <EmptyState title="No reading history" subtitle="Chapters you read will appear here." />
      ) : null}

      {!loading && !error && groupedChapters.length > 0 ? (
        <Box sx={{ pb: 10 }}>
          {groupedChapters.map(([date, items]) => (
            <Box key={date} sx={{ mb: 1 }}>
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
                {date}
              </Typography>
              <List disablePadding>
                {items.map((chapter) => (
                  <ListItemButton
                    key={chapter.id}
                    onClick={() => navigate(`/read/${chapter.id}`)}
                    sx={{ px: 2, py: 1 }}
                  >
                    <Avatar
                      variant="rounded"
                      src={resolveImageUrl(chapter.manga?.thumbnailUrl)}
                      sx={{ width: 56, height: 80, mr: 2, borderRadius: '8px' }}
                    />
                    <ListItemText
                      primary={
                        <Typography fontWeight={600} noWrap sx={{ color: '#fff', fontSize: '0.95rem' }}>
                          {chapter.manga?.title ?? 'Unknown manga'}
                        </Typography>
                      }
                      secondary={
                        <Box sx={{ mt: 0.5 }}>
                          <Typography component="span" variant="body2" display="block" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                            Ch. {chapter.chapterNumber} — {chapter.name}
                          </Typography>
                          <Typography component="span" variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                            {formatTime(chapter.lastReadAt)}
                          </Typography>
                        </Box>
                      }
                    />
                  </ListItemButton>
                ))}
              </List>
            </Box>
          ))}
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
