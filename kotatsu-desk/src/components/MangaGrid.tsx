import { Box, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { resolveImageUrl } from '@/api/storage';
import type { Manga } from '@/types';

interface MangaGridProps {
  mangas: Manga[];
  to: (manga: Manga) => string;
}

export function MangaGrid({ mangas, to }: MangaGridProps) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'repeat(3, minmax(0, 1fr))',
          sm: 'repeat(4, minmax(0, 1fr))',
          md: 'repeat(5, minmax(0, 1fr))',
          lg: 'repeat(6, minmax(0, 1fr))',
        },
        gap: 1.5,
        p: 2,
      }}
    >
      {mangas.map((manga) => (
        <MangaCard key={manga.id} manga={manga} href={to(manga)} />
      ))}
    </Box>
  );
}

function MangaCard({ manga, href }: { manga: Manga; href: string }) {
  const hasUnread = (manga.unreadCount ?? 0) > 0;
  const isStarted = hasUnread && manga.lastReadChapter; // Very basic check

  return (
    <Box
      component={Link}
      to={href}
      sx={{
        textDecoration: 'none',
        color: 'inherit',
        display: 'block',
        transition: 'transform 0.2s',
        '&:hover': {
          transform: 'scale(1.03)',
        },
      }}
    >
      <Box
        sx={{
          position: 'relative',
          borderRadius: '12px',
          overflow: 'hidden',
          aspectRatio: '2 / 3',
          bgcolor: 'rgba(255,255,255,0.08)',
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
        }}
      >
        <Box
          component="img"
          src={resolveImageUrl(manga.thumbnailUrl)}
          alt={manga.title}
          loading="lazy"
          sx={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
        
        {/* Unread badge (Kotatsu style - top right) */}
        {hasUnread ? (
          <Box
            sx={{
              position: 'absolute',
              top: 6,
              right: 6,
              bgcolor: '#FF6D00',
              color: '#fff',
              borderRadius: '10px',
              px: 0.8,
              py: 0.2,
              minWidth: 20,
              textAlign: 'center',
              boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
            }}
          >
            <Typography variant="caption" sx={{ fontSize: '0.65rem', fontWeight: 700, lineHeight: 1 }}>
              {manga.unreadCount}
            </Typography>
          </Box>
        ) : null}

        {/* Reading progress indicator (bottom right) */}
        {isStarted && manga.unreadCount !== undefined ? (
           <Box 
             sx={{ 
               position: 'absolute', 
               bottom: 6, 
               right: 6, 
               width: 24, 
               height: 24, 
               borderRadius: '50%', 
               bgcolor: 'rgba(0,0,0,0.7)', 
               display: 'flex', 
               alignItems: 'center', 
               justifyContent: 'center',
               backdropFilter: 'blur(4px)',
             }}
           >
             <Typography variant="caption" sx={{ color: '#fff', fontSize: '0.55rem', fontWeight: 600 }}>
               ...
             </Typography>
           </Box>
        ) : null}
      </Box>
      <Typography
        variant="body2"
        sx={{
          mt: 1,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          fontWeight: 600,
          lineHeight: 1.3,
          color: 'rgba(255,255,255,0.9)',
          fontSize: '0.8rem',
        }}
      >
        {manga.title}
      </Typography>
    </Box>
  );
}
