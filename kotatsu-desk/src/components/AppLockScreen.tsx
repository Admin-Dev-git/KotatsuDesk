import { useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { useAppLock } from '@/contexts/AppLockContext';

/* ── Shared dark-themed TextField sx ── */
const darkFieldSx = {
  '& .MuiOutlinedInput-root': {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: '12px',
    color: '#fff',
    '& fieldset': {
      border: '1px solid rgba(255,255,255,0.12)',
    },
    '&:hover fieldset': {
      borderColor: 'rgba(255,255,255,0.24)',
    },
    '&.Mui-focused fieldset': {
      border: '1px solid #FF6D00',
    },
  },
  '& .MuiInputLabel-root': {
    color: 'rgba(255,255,255,0.5)',
    '&.Mui-focused': {
      color: '#FF6D00',
    },
  },
  '& .MuiInputBase-input': {
    color: '#fff',
  },
  '& input:-webkit-autofill': {
    WebkitBoxShadow: '0 0 0 100px #1a1a1a inset',
    WebkitTextFillColor: '#fff',
    caretColor: '#fff',
  },
} as const;

export function AppLockScreen() {
  const { unlock } = useAppLock();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!password.trim()) return;

    setSubmitting(true);
    setError('');

    try {
      const success = await unlock(password);
      if (!success) {
        setError('Wrong password');
        setPassword('');
      }
    } catch {
      setError('Unlock failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <style>{`
        @keyframes lockFadeIn {
          from { opacity: 0; transform: translateY(20px) scale(0.98); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes lockPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @keyframes lockShake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-8px); }
          40% { transform: translateX(8px); }
          60% { transform: translateX(-6px); }
          80% { transform: translateX(6px); }
        }
      `}</style>

      <Box
        sx={{
          position: 'fixed',
          inset: 0,
          zIndex: 9999,
          bgcolor: '#000000',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 2,
        }}
      >
        <Box
          sx={{
            maxWidth: 380,
            width: '100%',
            animation: 'lockFadeIn 0.5s ease-out both',
            textAlign: 'center',
          }}
        >
          {/* Lock icon with pulse animation */}
          <Box
            sx={{
              width: 88,
              height: 88,
              mx: 'auto',
              mb: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, rgba(255,109,0,0.15) 0%, rgba(255,143,0,0.08) 100%)',
              border: '1px solid rgba(255,109,0,0.2)',
              animation: 'lockPulse 3s ease-in-out infinite',
            }}
          >
            <LockOutlinedIcon sx={{ fontSize: 42, color: '#FF6D00' }} />
          </Box>

          {/* Title */}
          <Typography
            variant="h4"
            sx={{ fontWeight: 700, color: '#fff', mb: 0.5 }}
          >
            KotatsuDesk
          </Typography>

          {/* Subtitle */}
          <Typography
            variant="body2"
            sx={{ color: 'rgba(255,255,255,0.45)', mb: 4 }}
          >
            App is locked — enter your password to continue
          </Typography>

          {/* Error */}
          {error && (
            <Box
              sx={{
                mb: 2,
                py: 1,
                px: 2,
                borderRadius: '8px',
                backgroundColor: 'rgba(255,50,50,0.1)',
                border: '1px solid rgba(255,50,50,0.3)',
                boxShadow: '0 0 12px rgba(255,50,50,0.15)',
                animation: 'lockShake 0.5s ease-in-out',
              }}
            >
              <Typography variant="body2" sx={{ color: '#ff6b6b' }}>
                {error}
              </Typography>
            </Box>
          )}

          {/* Password form */}
          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              label="Password"
              variant="outlined"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              fullWidth
              required
              autoFocus
              autoComplete="off"
              sx={{ ...darkFieldSx, mb: 3 }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label="toggle password visibility"
                      onClick={() => setShowPassword((prev) => !prev)}
                      edge="end"
                      sx={{ color: 'rgba(255,255,255,0.5)' }}
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            {/* Unlock button */}
            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              disabled={submitting}
              disableElevation
              sx={{
                py: 1.5,
                borderRadius: '12px',
                fontWeight: 700,
                fontSize: '1rem',
                textTransform: 'none',
                background: 'linear-gradient(135deg, #FF6D00 0%, #FF8F00 100%)',
                color: '#fff',
                transition: 'filter 0.2s ease',
                '&:hover': {
                  background: 'linear-gradient(135deg, #FF6D00 0%, #FF8F00 100%)',
                  filter: 'brightness(1.15)',
                },
                '&.Mui-disabled': {
                  background: 'linear-gradient(135deg, #FF6D00 0%, #FF8F00 100%)',
                  opacity: 0.7,
                  color: '#fff',
                },
              }}
            >
              {submitting ? (
                <CircularProgress size={24} sx={{ color: '#fff' }} />
              ) : (
                'Unlock'
              )}
            </Button>
          </Box>

          {/* Hint */}
          <Typography
            variant="caption"
            sx={{ display: 'block', mt: 3, color: 'rgba(255,255,255,0.15)' }}
          >
            Protect the app is enabled
          </Typography>
        </Box>
      </Box>
    </>
  );
}
