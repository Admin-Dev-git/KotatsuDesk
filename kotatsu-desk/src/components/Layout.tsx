import {
  Box,
  IconButton,
  InputBase,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SearchIcon from '@mui/icons-material/Search';
import { useNavigate } from 'react-router-dom';
import type { ReactNode } from 'react';

interface TopBarProps {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  actions?: ReactNode;
}

export function TopBar({
  title,
  showBack = false,
  onBack,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search manga…',
  actions,
}: TopBarProps) {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        bgcolor: '#000000',
        display: 'flex',
        alignItems: 'center',
        minHeight: { xs: 64, sm: 72 },
        px: 2,
        gap: 1,
        position: 'sticky',
        top: 0,
        zIndex: (theme) => theme.zIndex.appBar,
      }}
    >
      {showBack ? (
        <IconButton
          edge="start"
          onClick={() => (onBack ? onBack() : navigate(-1))}
          aria-label="Back"
          sx={{ color: '#fff', mr: 1 }}
        >
          <ArrowBackIcon />
        </IconButton>
      ) : null}

      {onSearchChange ? (
        <Box
          component="form"
          sx={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            bgcolor: 'rgba(255,255,255,0.08)',
            borderRadius: 28,
            px: 2,
            py: 1,
          }}
          onSubmit={(event) => event.preventDefault()}
        >
          <SearchIcon sx={{ color: 'rgba(255,255,255,0.5)', mr: 1.5 }} />
          <InputBase
            placeholder={searchPlaceholder}
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            sx={{ flex: 1, color: '#fff' }}
            inputProps={{ 'aria-label': searchPlaceholder }}
          />
        </Box>
      ) : (
        <Typography variant="h6" sx={{ flex: 1, fontWeight: 700, color: '#fff' }}>
          {title}
        </Typography>
      )}

      {actions}
    </Box>
  );
}

interface MainLayoutProps {
  children: ReactNode;
  bottomNav?: ReactNode;
  hideBottomNav?: boolean;
}

export function MainLayout({ children, bottomNav, hideBottomNav = false }: MainLayoutProps) {
  return (
    <Box sx={{ minHeight: '100dvh', bgcolor: '#000000', color: '#fff' }}>
      {children}
      {!hideBottomNav && bottomNav ? (
        <Box
          sx={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: (theme) => theme.zIndex.appBar,
          }}
        >
          {bottomNav}
        </Box>
      ) : null}
      {!hideBottomNav ? <Box sx={{ height: 80 }} /> : null}
    </Box>
  );
}
