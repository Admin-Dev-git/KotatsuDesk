import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import ExtensionIcon from '@mui/icons-material/Extension';
import LogoutIcon from '@mui/icons-material/Logout';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { BottomNav } from '@/components/BottomNav';
import { MainLayout, TopBar } from '@/components/Layout';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateViews';
import { useAuth } from '@/contexts/AuthContext';
import { useAppTheme } from '@/contexts/ThemeContext';
import { useAppLock } from '@/contexts/AppLockContext';
import { fetchExtensions, installExtension } from '@/api/manga';
import type { Extension } from '@/types';

export function SettingsPage() {
  const { logout, authRequired } = useAuth();
  const { mode, toggleTheme } = useAppTheme();
  const { lockEnabled, setLockEnabled } = useAppLock();
  const [extensions, setExtensions] = useState<Extension[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [installing, setInstalling] = useState<string | null>(null);

  /* ── Lock setup dialog state ── */
  const [lockDialogOpen, setLockDialogOpen] = useState(false);
  const [lockPassword, setLockPassword] = useState('');
  const [lockPasswordConfirm, setLockPasswordConfirm] = useState('');
  const [lockDialogError, setLockDialogError] = useState('');
  const [showLockPassword, setShowLockPassword] = useState(false);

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

  /* ── Lock toggle handler ── */
  const handleLockToggle = () => {
    if (lockEnabled) {
      // Disable lock — no password needed
      setLockEnabled(false);
    } else {
      // Enable lock — show dialog to set password
      setLockPassword('');
      setLockPasswordConfirm('');
      setLockDialogError('');
      setShowLockPassword(false);
      setLockDialogOpen(true);
    }
  };

  const handleLockPasswordSubmit = async () => {
    if (!lockPassword.trim()) {
      setLockDialogError('Password cannot be empty');
      return;
    }
    if (lockPassword.length < 4) {
      setLockDialogError('Password must be at least 4 characters');
      return;
    }
    if (lockPassword !== lockPasswordConfirm) {
      setLockDialogError('Passwords do not match');
      return;
    }
    try {
      await setLockEnabled(true, lockPassword);
      setLockDialogOpen(false);
    } catch {
      setLockDialogError('Failed to enable lock');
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

      {/* ── Privacy section (like Kotatsu) ── */}
      <Typography
        variant="overline"
        sx={{ px: 2, display: 'block', color: 'primary.main', mt: 1, mb: 0.5 }}
      >
        Privacy
      </Typography>

      <List sx={{ px: 1 }}>
        <ListItem sx={{ borderRadius: 3 }}>
          <ListItemIcon sx={{ minWidth: 40 }}>
            <LockOutlinedIcon sx={{ color: lockEnabled ? 'primary.main' : 'text.secondary' }} />
          </ListItemIcon>
          <ListItemText
            primary="Protect the app"
            secondary="Ask for password when starting KotatsuDesk"
          />
          <Switch checked={lockEnabled} onChange={handleLockToggle} />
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

      {/* ── Set lock password dialog ── */}
      <Dialog
        open={lockDialogOpen}
        onClose={() => setLockDialogOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: 'background.paper',
            borderRadius: 4,
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Set app lock password</DialogTitle>
        <DialogContent sx={{ pt: '8px !important' }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            This password will be required every time you open KotatsuDesk or return to the tab.
          </Typography>

          {lockDialogError && (
            <Typography variant="body2" color="error" sx={{ mb: 2 }}>
              {lockDialogError}
            </Typography>
          )}

          <TextField
            label="Password"
            type={showLockPassword ? 'text' : 'password'}
            value={lockPassword}
            onChange={(e) => setLockPassword(e.target.value)}
            fullWidth
            autoFocus
            sx={{ mb: 2 }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowLockPassword((p) => !p)}
                    edge="end"
                    size="small"
                  >
                    {showLockPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <TextField
            label="Confirm password"
            type={showLockPassword ? 'text' : 'password'}
            value={lockPasswordConfirm}
            onChange={(e) => setLockPasswordConfirm(e.target.value)}
            fullWidth
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setLockDialogOpen(false)} color="inherit">
            Cancel
          </Button>
          <Button onClick={handleLockPasswordSubmit} variant="contained" disableElevation>
            Enable lock
          </Button>
        </DialogActions>
      </Dialog>
    </MainLayout>
  );
}
