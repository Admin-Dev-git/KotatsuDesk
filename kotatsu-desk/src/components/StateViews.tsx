import { Box, CircularProgress, Typography } from '@mui/material';

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        py: 8,
      }}
    >
      <CircularProgress color="primary" />
      <Typography color="text.secondary">{label}</Typography>
    </Box>
  );
}

export function EmptyState({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <Box sx={{ textAlign: 'center', py: 8, px: 3 }}>
      <Typography variant="h6" gutterBottom>
        {title}
      </Typography>
      {subtitle ? (
        <Typography color="text.secondary" variant="body2">
          {subtitle}
        </Typography>
      ) : null}
    </Box>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <Box sx={{ textAlign: 'center', py: 8, px: 3 }}>
      <Typography color="error" variant="body1">
        {message}
      </Typography>
    </Box>
  );
}
