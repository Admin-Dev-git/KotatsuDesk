import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Box,
  IconButton,
  LinearProgress,
  MenuItem,
  Select,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CloseIcon from '@mui/icons-material/Close';
import SettingsIcon from '@mui/icons-material/Settings';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchChapterPages, markChapterRead } from '@/api/manga';
import { resolveUrl, storage } from '@/api/storage';
import { MainLayout } from '@/components/Layout';
import { ErrorState, LoadingState } from '@/components/StateViews';
import type { ReaderSettings, ReadingMode } from '@/types';

const defaultReaderSettings: ReaderSettings = {
  mode: 'ltr',
  fit: 'width',
  background: '#000000',
};

export function ReaderPage() {
  const { id } = useParams();
  const chapterId = Number(id);
  const navigate = useNavigate();
  const [pages, setPages] = useState<string[]>([]);
  const [pageIndex, setPageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showControls, setShowControls] = useState(true);
  const [settings, setSettings] = useState<ReaderSettings>(() =>
    storage.getReaderSettings(defaultReaderSettings),
  );

  useEffect(() => {
    storage.setReaderSettings(settings);
  }, [settings]);

  useEffect(() => {
    if (!chapterId) return;

    fetchChapterPages(chapterId)
      .then((loadedPages) => {
        setPages(loadedPages);
        setPageIndex(0);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load chapter'))
      .finally(() => setLoading(false));
  }, [chapterId]);

  const pageUrls = useMemo(() => pages.map((page) => resolveUrl(page)), [pages]);

  const saveProgress = useCallback(
    async (index: number, finished: boolean) => {
      if (!chapterId) return;
      await markChapterRead(chapterId, finished, index);
    },
    [chapterId],
  );

  const goToPage = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(nextIndex, pageUrls.length - 1));
      setPageIndex(clamped);
      void saveProgress(clamped, clamped >= pageUrls.length - 1);
    },
    [pageUrls.length, saveProgress],
  );

  const goNext = useCallback(() => {
    if (pageIndex >= pageUrls.length - 1) return;
    goToPage(pageIndex + 1);
  }, [goToPage, pageIndex, pageUrls.length]);

  const goPrev = useCallback(() => {
    if (pageIndex <= 0) return;
    goToPage(pageIndex - 1);
  }, [goToPage, pageIndex]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight' || event.key === ' ') {
        event.preventDefault();
        if (settings.mode === 'rtl') goPrev();
        else goNext();
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        if (settings.mode === 'rtl') goNext();
        else goPrev();
      }
      if (event.key === 'Escape') navigate(-1);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, navigate, settings.mode]);

  if (loading) {
    return <LoadingState label="Loading chapter…" />;
  }

  if (error) {
    return <ErrorState message={error} />;
  }

  const isVertical = settings.mode === 'vertical' || settings.mode === 'webtoon';

  return (
    <MainLayout hideBottomNav>
      <Box
        sx={{
          minHeight: '100dvh',
          bgcolor: settings.background,
          color: '#fff',
          position: 'relative',
        }}
        onClick={() => setShowControls((value) => !value)}
      >
        {showControls ? (
          <Box
            sx={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              zIndex: 10,
              bgcolor: 'rgba(0,0,0,0.75)',
              backdropFilter: 'blur(8px)',
              px: 1,
              py: 1,
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <IconButton color="inherit" onClick={() => navigate(-1)} aria-label="Close reader">
                <CloseIcon />
              </IconButton>
              <Typography sx={{ flex: 1 }} variant="body2">
                Page {pageIndex + 1} / {pageUrls.length}
              </Typography>
              <Select
                size="small"
                value={settings.mode}
                onChange={(event) =>
                  setSettings((current) => ({
                    ...current,
                    mode: event.target.value as ReadingMode,
                  }))
                }
                sx={{ color: '#fff', '.MuiOutlinedInput-notchedOutline': { borderColor: '#666' } }}
              >
                <MenuItem value="ltr">Left to right</MenuItem>
                <MenuItem value="rtl">Right to left</MenuItem>
                <MenuItem value="vertical">Vertical</MenuItem>
                <MenuItem value="webtoon">Webtoon</MenuItem>
              </Select>
              <IconButton color="inherit" aria-label="Reader settings">
                <SettingsIcon />
              </IconButton>
            </Box>
            <LinearProgress
              variant="determinate"
              value={pageUrls.length ? ((pageIndex + 1) / pageUrls.length) * 100 : 0}
              sx={{ mt: 1 }}
            />
          </Box>
        ) : null}

        {isVertical ? (
          <Box sx={{ pt: showControls ? 8 : 0, pb: 2 }}>
            {pageUrls.map((url, index) => (
              <Box
                key={`${url}-${index}`}
                component="img"
                src={url}
                alt={`Page ${index + 1}`}
                loading="lazy"
                sx={{
                  width: '100%',
                  display: 'block',
                  mx: 'auto',
                  maxWidth: settings.mode === 'webtoon' ? 800 : '100%',
                }}
              />
            ))}
          </Box>
        ) : (
          <Box
            sx={{
              minHeight: '100dvh',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pt: showControls ? 8 : 0,
            }}
          >
            <Box
              component="img"
              src={pageUrls[pageIndex]}
              alt={`Page ${pageIndex + 1}`}
              sx={{
                maxWidth: '100%',
                maxHeight: '100dvh',
                objectFit: settings.fit === 'width' ? 'contain' : 'scale-down',
              }}
            />
          </Box>
        )}

        {!isVertical && showControls ? (
          <>
            <IconButton
              onClick={(event) => {
                event.stopPropagation();
                settings.mode === 'rtl' ? goNext() : goPrev();
              }}
              sx={{
                position: 'fixed',
                left: 8,
                top: '50%',
                transform: 'translateY(-50%)',
                bgcolor: 'rgba(0,0,0,0.4)',
                color: '#fff',
              }}
              aria-label="Previous page"
            >
              <ArrowBackIcon />
            </IconButton>
            <IconButton
              onClick={(event) => {
                event.stopPropagation();
                settings.mode === 'rtl' ? goPrev() : goNext();
              }}
              sx={{
                position: 'fixed',
                right: 8,
                top: '50%',
                transform: 'translateY(-50%)',
                bgcolor: 'rgba(0,0,0,0.4)',
                color: '#fff',
              }}
              aria-label="Next page"
            >
              <ArrowForwardIcon />
            </IconButton>
          </>
        ) : null}

        {!isVertical ? (
          <>
            <Box
              sx={{ position: 'fixed', left: 0, top: 0, bottom: 0, width: '33%', zIndex: 5 }}
              onClick={(event) => {
                event.stopPropagation();
                settings.mode === 'rtl' ? goNext() : goPrev();
                setShowControls(false);
              }}
            />
            <Box
              sx={{ position: 'fixed', right: 0, top: 0, bottom: 0, width: '33%', zIndex: 5 }}
              onClick={(event) => {
                event.stopPropagation();
                settings.mode === 'rtl' ? goPrev() : goNext();
                setShowControls(false);
              }}
            />
          </>
        ) : null}
      </Box>
    </MainLayout>
  );
}
