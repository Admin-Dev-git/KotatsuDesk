import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Typography,
} from '@mui/material';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import GridViewIcon from '@mui/icons-material/GridView';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ShareIcon from '@mui/icons-material/Share';
import DownloadIcon from '@mui/icons-material/Download';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { useNavigate, useParams } from 'react-router-dom';
import {
  fetchMangaChapters,
  fetchMangaDetails,
  setMangaInLibrary,
} from '@/api/manga';
import { resolveImageUrl } from '@/api/storage';
import { MainLayout, TopBar } from '@/components/Layout';
import { ErrorState, LoadingState } from '@/components/StateViews';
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
  const [descExpanded, setDescExpanded] = useState(false);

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

  if (loading) return <MainLayout hideBottomNav><TopBar title="Loading" showBack /><LoadingState /></MainLayout>;
  if (error) return <MainLayout hideBottomNav><TopBar title="Error" showBack /><ErrorState message={error} /></MainLayout>;
  if (!manga) return null;

  const coverUrl = resolveImageUrl(manga.thumbnailUrl);
  const totalChapters = chapters.length;
  const readChapters = chapters.filter(c => c.isRead).length;
  const progressPercent = totalChapters > 0 ? (readChapters / totalChapters) * 100 : 0;
  
  // Find current active chapter for marker
  const activeChapter = chapters.find((chapter) => !chapter.isRead) ?? chapters[0];

  return (
    <MainLayout hideBottomNav>
      <Box sx={{ position: 'relative' }}>
        {/* TopBar over blur */}
        <Box sx={{ position: 'relative', zIndex: 10, bgcolor: 'transparent' }}>
          <IconButton onClick={() => navigate(-1)} sx={{ color: '#fff', m: 1 }}>
             <ArrowBackIcon />
          </IconButton>
          <Box sx={{ position: 'absolute', right: 8, top: 8, display: 'flex' }}>
            <IconButton sx={{ color: '#fff' }}><ShareIcon /></IconButton>
            <IconButton sx={{ color: '#fff' }}><DownloadIcon /></IconButton>
            <IconButton sx={{ color: '#fff' }}><MoreVertIcon /></IconButton>
          </Box>
        </Box>

        {/* Blurred background */}
        <Box 
          sx={{ 
            position: 'absolute', 
            top: 0, 
            left: 0, 
            right: 0, 
            height: 380, 
            backgroundImage: `url(${coverUrl})`, 
            backgroundSize: 'cover', 
            backgroundPosition: 'center',
            filter: 'blur(30px) brightness(0.4)', 
            zIndex: 0,
            maskImage: 'linear-gradient(to bottom, black 60%, transparent 100%)'
          }} 
        />

        {/* Header content */}
        <Box sx={{ position: 'relative', zIndex: 1, px: 2, pt: 4, pb: 2 }}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-end', mb: 3 }}>
            <Box
              component="img"
              src={coverUrl}
              alt={manga.title}
              sx={{
                width: 140,
                borderRadius: '12px',
                aspectRatio: '2 / 3',
                objectFit: 'cover',
                boxShadow: '0 8px 16px rgba(0,0,0,0.5)',
              }}
            />
            <Box sx={{ flex: 1, pb: 1 }}>
              <Typography variant="h5" sx={{ fontWeight: 700, color: '#fff', lineHeight: 1.2, mb: 1, textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
                {manga.title}
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', mb: 2 }}>
                {manga.author || 'Unknown'}
              </Typography>
              
              <Button
                variant="outlined"
                onClick={toggleLibrary}
                disabled={updatingLibrary}
                startIcon={manga.inLibrary ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                endIcon={<ArrowDropDownIcon />}
                sx={{
                  color: '#fff',
                  borderColor: 'rgba(255,255,255,0.3)',
                  borderRadius: '20px',
                  textTransform: 'none',
                  px: 2,
                  py: 0.5,
                  '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.1)' }
                }}
              >
                {manga.inLibrary ? 'In library' : 'Favorite this'}
              </Button>
            </Box>
          </Box>

          {/* Info Table */}
          <Box sx={{ bgcolor: 'rgba(255,255,255,0.06)', borderRadius: '12px', p: 2, mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', fontWeight: 600 }}>Source</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 16, height: 16, bgcolor: 'primary.main', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography sx={{ fontSize: 10, color: '#fff', fontWeight: 'bold' }}>T</Typography>
                </Box>
                <Typography variant="body2" sx={{ color: '#fff' }}>{manga.source?.displayName || 'Unknown'}</Typography>
              </Box>
            </Box>
            
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', fontWeight: 600 }}>State</Typography>
              <Typography variant="body2" sx={{ color: '#fff' }}>{manga.status || 'Unknown'}</Typography>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', fontWeight: 600 }}>Chapters</Typography>
              <Typography variant="body2" sx={{ color: '#fff' }}>Chapter {readChapters} of {totalChapters}</Typography>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', fontWeight: 600, width: 80 }}>Progress</Typography>
              <Box sx={{ flex: 1, mx: 2, height: 4, bgcolor: 'rgba(255,255,255,0.1)', borderRadius: 2 }}>
                <Box sx={{ width: `${progressPercent}%`, height: '100%', bgcolor: 'primary.main', borderRadius: 2 }} />
              </Box>
              <Typography variant="body2" sx={{ color: '#fff', minWidth: 35, textAlign: 'right' }}>{Math.round(progressPercent)}%</Typography>
            </Box>
          </Box>

          {/* Description */}
          <Box sx={{ mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#fff' }}>Description</Typography>
              {manga.description && (
                <Typography 
                  variant="body2" 
                  onClick={() => setDescExpanded(!descExpanded)}
                  sx={{ color: '#fff', cursor: 'pointer', fontWeight: 600 }}
                >
                  {descExpanded ? 'Less' : 'More'}
                </Typography>
              )}
            </Box>
            <Typography 
              variant="body2" 
              sx={{ 
                color: 'rgba(255,255,255,0.7)', 
                lineHeight: 1.5,
                display: descExpanded ? 'block' : '-webkit-box',
                WebkitLineClamp: descExpanded ? 'unset' : 3,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden'
              }}
            >
              {manga.description ? manga.description.replace(/<[^>]+>/g, '') : 'No description provided.'}
            </Typography>
            
            <Box sx={{ display: 'flex', gap: 1, mt: 2, overflowX: 'auto', '&::-webkit-scrollbar': { display: 'none' } }}>
              {(manga.genre ?? []).map((genre) => (
                <Chip 
                  key={genre} 
                  label={genre} 
                  variant="outlined"
                  size="small"
                  sx={{ 
                    borderColor: 'rgba(255,255,255,0.2)', 
                    color: 'rgba(255,255,255,0.8)',
                    borderRadius: '8px'
                  }} 
                />
              ))}
            </Box>
          </Box>

          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#fff', mb: 1 }}>
            {chapters.length} chapters
          </Typography>

          <List disablePadding sx={{ pb: 10 }}>
            {chapters.map((chapter) => {
              const isActive = activeChapter?.id === chapter.id;
              return (
                <ListItemButton
                  key={chapter.id}
                  onClick={() => navigate(`/read/${chapter.id}`)}
                  sx={{ px: 1, py: 1.5, borderRadius: '8px' }}
                >
                  <Box sx={{ width: 24, display: 'flex', justifyContent: 'center' }}>
                    {isActive ? (
                      <Typography sx={{ color: 'primary.main', fontSize: '0.8rem' }}>▶</Typography>
                    ) : null}
                  </Box>
                  <ListItemText
                    primary={
                      <Typography sx={{ color: chapter.isRead ? 'rgba(255,255,255,0.4)' : '#fff', fontWeight: chapter.isRead ? 400 : 600, fontSize: '0.95rem' }}>
                        {chapter.name || `Chapter ${chapter.chapterNumber}`}
                      </Typography>
                    }
                    secondary={
                      <Typography sx={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem', mt: 0.5 }}>
                        {chapter.uploadDate ? new Date(chapter.uploadDate).toLocaleDateString() : ''}
                      </Typography>
                    }
                  />
                  {chapter.isDownloaded ? (
                    <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'primary.main' }} />
                  ) : null}
                </ListItemButton>
              );
            })}
          </List>
        </Box>
      </Box>

      {/* Fixed Bottom Action Bar */}
      <Box 
        sx={{ 
          position: 'fixed', 
          bottom: 0, 
          left: 0, 
          right: 0, 
          bgcolor: '#1A1A1A', 
          borderTop: '1px solid rgba(255,255,255,0.08)',
          px: 2, 
          py: 1.5,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          zIndex: 50,
          pb: 'calc(12px + env(safe-area-inset-bottom))'
        }}
      >
        <Box sx={{ display: 'flex', gap: 2 }}>
          <IconButton sx={{ color: 'rgba(255,255,255,0.6)' }}><FormatListBulletedIcon /></IconButton>
          <IconButton sx={{ color: 'rgba(255,255,255,0.6)' }}><GridViewIcon /></IconButton>
          <IconButton sx={{ color: 'rgba(255,255,255,0.6)' }}><BookmarkIcon /></IconButton>
        </Box>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <Button 
            variant="contained" 
            onClick={startReading}
            sx={{ 
              bgcolor: 'rgba(255,255,255,0.1)', 
              color: '#fff', 
              borderRadius: '24px', 
              px: 4, 
              textTransform: 'none',
              fontWeight: 600,
              '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' }
            }}
          >
            Continue
          </Button>
          <IconButton sx={{ color: 'rgba(255,255,255,0.6)' }} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <ArrowUpwardIcon />
          </IconButton>
        </Box>
      </Box>
    </MainLayout>
  );
}
