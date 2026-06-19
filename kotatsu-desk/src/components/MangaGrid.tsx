import { Box, Chip, Typography } from '@mui/material';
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
  return (
    <Box
      component={Link}
      to={href}
      sx={{
        textDecoration: 'none',
        color: 'inherit',
        display: 'block',
      }}
    >
      <Box
        sx={{
          position: 'relative',
          borderRadius: 3,
          overflow: 'hidden',
          aspectRatio: '2 / 3',
          bgcolor: 'action.hover',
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
        {(manga.unreadCount ?? 0) > 0 ? (
          <Chip
            label={manga.unreadCount}
            size="small"
            color="primary"
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              height: 22,
              fontSize: '0.7rem',
            }}
          />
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
          fontWeight: 500,
          lineHeight: 1.3,
        }}
      >
        {manga.title}
      </Typography>
    </Box>
  );
}
