import {
  AppBar,
  Box,
  IconButton,
  InputBase,
  Paper,
  Toolbar,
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
    <AppBar
      position="sticky"
      elevation={0}
      color="default"
      sx={{
        borderBottom: 1,
        borderColor: 'divider',
        bgcolor: 'background.default',
      }}
    >
      <Toolbar sx={{ gap: 1, minHeight: { xs: 64, sm: 72 } }}>
        {showBack ? (
          <IconButton
            edge="start"
            onClick={() => (onBack ? onBack() : navigate(-1))}
            aria-label="Back"
          >
            <ArrowBackIcon />
          </IconButton>
        ) : null}

        {onSearchChange ? (
          <Paper
            component="form"
            elevation={0}
            sx={{
              px: 1.5,
              py: 0.5,
              display: 'flex',
              alignItems: 'center',
              flex: 1,
              bgcolor: 'action.hover',
              borderRadius: 999,
            }}
            onSubmit={(event) => event.preventDefault()}
          >
            <SearchIcon sx={{ color: 'text.secondary', mr: 1 }} />
            <InputBase
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(event) => onSearchChange(event.target.value)}
              sx={{ flex: 1 }}
              inputProps={{ 'aria-label': searchPlaceholder }}
            />
          </Paper>
        ) : (
          <Typography variant="h6" sx={{ flex: 1, fontWeight: 700 }}>
            {title}
          </Typography>
        )}

        {actions}
      </Toolbar>
    </AppBar>
  );
}

interface MainLayoutProps {
  children: ReactNode;
  bottomNav?: ReactNode;
  hideBottomNav?: boolean;
}

export function MainLayout({ children, bottomNav, hideBottomNav = false }: MainLayoutProps) {
  return (
    <Box sx={{ minHeight: '100dvh', bgcolor: 'background.default' }}>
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
      {!hideBottomNav ? <Box sx={{ height: 72 }} /> : null}
    </Box>
  );
}
