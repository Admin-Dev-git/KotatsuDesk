import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Divider,
  List,
  ListItem,
  ListItemText,
  Switch,
  Typography,
} from '@mui/material';
import ExtensionIcon from '@mui/icons-material/Extension';
import LogoutIcon from '@mui/icons-material/Logout';
import { BottomNav } from '@/components/BottomNav';
import { MainLayout, TopBar } from '@/components/Layout';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateViews';
import { useAuth } from '@/contexts/AuthContext';
import { useAppTheme } from '@/contexts/ThemeContext';
import { fetchExtensions, installExtension } from '@/api/manga';
import type { Extension } from '@/types';

export function SettingsPage() {
  const { logout, authRequired } = useAuth();
  const { mode, toggleTheme } = useAppTheme();
  const [extensions, setExtensions] = useState<Extension[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [installing, setInstalling] = useState<string | null>(null);

  const loadExtensions = () => {
    setLoading(true);
    fetchExtensions()
      .then(setExtensions)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load extensions'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadExtensions();
  }, []);

  const handleInstall = async (pkgName: string) => {
    setInstalling(pkgName);
    try {
      await installExtension(pkgName);
      loadExtensions();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Install failed');
    } finally {
      setInstalling(null);
    }
  };

  const notInstalled = extensions.filter((extension) => !extension.isInstalled);
  const installed = extensions.filter((extension) => extension.isInstalled);

  return (
    <MainLayout bottomNav={<BottomNav />}>
      <TopBar title="More" />

      <List sx={{ px: 1 }}>
        <ListItem sx={{ borderRadius: 3 }}>
          <ListItemText primary="Dark theme" secondary="Kotatsu-style light / dark mode" />
          <Switch checked={mode === 'dark'} onChange={toggleTheme} />
        </ListItem>
      </List>

      <Divider sx={{ my: 1 }} />

      <Box sx={{ px: 2, py: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
        <ExtensionIcon color="primary" />
        <Typography variant="subtitle1" fontWeight={700}>
          Tachiyomi Extensions
        </Typography>
      </Box>

      <Typography variant="body2" color="text.secondary" sx={{ px: 2, mb: 2 }}>
        Extensions are powered by Suwayomi Server. Add extension repos in your server config
        (`EXTENSION_REPOS`), then install sources here.
      </Typography>

      {loading ? <LoadingState /> : null}
      {!loading && error ? <ErrorState message={error} /> : null}

      {!loading && installed.length > 0 ? (
        <>
          <Typography variant="overline" sx={{ px: 2 }}>
            Installed ({installed.length})
          </Typography>
          <List dense sx={{ px: 1 }}>
            {installed.slice(0, 20).map((extension) => (
              <ListItem key={extension.pkgName} sx={{ borderRadius: 3 }}>
                <ListItemText primary={extension.name} secondary={extension.versionName} />
              </ListItem>
            ))}
          </List>
        </>
      ) : null}

      {!loading && notInstalled.length > 0 ? (
        <>
          <Typography variant="overline" sx={{ px: 2, display: 'block', mt: 1 }}>
            Available to install
          </Typography>
          <List sx={{ px: 1 }}>
            {notInstalled.slice(0, 30).map((extension) => (
              <ListItem
                key={extension.pkgName}
                secondaryAction={
                  <Button
                    size="small"
                    variant="outlined"
                    disabled={installing === extension.pkgName}
                    onClick={() => handleInstall(extension.pkgName)}
                  >
                    {installing === extension.pkgName ? 'Installing…' : 'Install'}
                  </Button>
                }
                sx={{ borderRadius: 3, mb: 0.5 }}
              >
                <ListItemText primary={extension.name} secondary={extension.lang.toUpperCase()} />
              </ListItem>
            ))}
          </List>
        </>
      ) : null}

      {!loading && installed.length === 0 && notInstalled.length === 0 ? (
        <EmptyState
          title="No extensions found"
          subtitle="Configure EXTENSION_REPOS in docker-compose.env and restart the server."
        />
      ) : null}

      {authRequired ? (
        <Box sx={{ px: 2, py: 3 }}>
          <Button
            variant="outlined"
            color="inherit"
            startIcon={<LogoutIcon />}
            onClick={logout}
            fullWidth
          >
            Sign out
          </Button>
        </Box>
      ) : null}
    </MainLayout>
  );
}
