import { useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Container,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { LoadingState } from '@/components/StateViews';

/* ── Shared dark-themed TextField sx overrides ── */
const darkFieldSx = {
  mb: 2,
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
  /* autofill dark fix */
  '& input:-webkit-autofill': {
    WebkitBoxShadow: '0 0 0 100px #1a1a1a inset',
    WebkitTextFillColor: '#fff',
    caretColor: '#fff',
  },
} as const;

export function LoginPage() {
  const { isAuthenticated, isLoading, authRequired, login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  /* ── Early-return guards (unchanged logic) ── */
  if (isLoading) {
    return <LoadingState label="Connecting to server…" />;
  }

  if (isAuthenticated) {
    return <Navigate to="/favorites" replace />;
  }

  if (!authRequired) {
    return <Navigate to="/favorites" replace />;
  }

  /* ── Handlers ── */
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      await login(username, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePassword = () => setShowPassword((prev) => !prev);

  return (
    <>
      {/* Keyframe definitions */}
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(24px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes shakeX {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-8px); }
          40% { transform: translateX(8px); }
          60% { transform: translateX(-6px); }
          80% { transform: translateX(6px); }
        }
      `}</style>

      <Box
        sx={{
          minHeight: '100dvh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: '#000000',
          p: 2,
        }}
      >
        <Container maxWidth="xs">
          {/* Card / form container */}
          <Box
            sx={{
              animation: 'fadeInUp 0.6s ease-out both',
              p: 5,
              borderRadius: '20px',
              backgroundColor: 'rgba(255,255,255,0.04)',
              textAlign: 'center',
            }}
          >
            {/* Lock icon */}
            <Box
              sx={{
                width: 72,
                height: 72,
                mx: 'auto',
                mb: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '50%',
                backgroundColor: 'rgba(255,255,255,0.08)',
              }}
            >
              <LockOutlinedIcon sx={{ fontSize: 36, color: '#FF6D00' }} />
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
              sx={{ color: 'rgba(255,255,255,0.5)', mb: 4 }}
            >
              Private manga reader — enter your credentials
            </Typography>

            {/* Error message */}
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
                  animation: 'shakeX 0.5s ease-in-out',
                }}
              >
                <Typography variant="body2" sx={{ color: '#ff6b6b' }}>
                  {error}
                </Typography>
              </Box>
            )}

            {/* Form */}
            <Box component="form" onSubmit={handleSubmit}>
              {/* Username */}
              <TextField
                label="Username"
                variant="outlined"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                fullWidth
                required
                autoComplete="username"
                sx={darkFieldSx}
              />

              {/* Password */}
              <TextField
                label="Password"
                variant="outlined"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                fullWidth
                required
                autoComplete="current-password"
                sx={{ ...darkFieldSx, mb: 3 }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={handleTogglePassword}
                        edge="end"
                        sx={{ color: 'rgba(255,255,255,0.5)' }}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              {/* Sign in button */}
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
                  background:
                    'linear-gradient(135deg, #FF6D00 0%, #FF8F00 100%)',
                  color: '#fff',
                  transition: 'filter 0.2s ease',
                  '&:hover': {
                    background:
                      'linear-gradient(135deg, #FF6D00 0%, #FF8F00 100%)',
                    filter: 'brightness(1.15)',
                  },
                  '&.Mui-disabled': {
                    background:
                      'linear-gradient(135deg, #FF6D00 0%, #FF8F00 100%)',
                    opacity: 0.7,
                    color: '#fff',
                  },
                }}
              >
                {submitting ? (
                  <CircularProgress size={24} sx={{ color: '#fff' }} />
                ) : (
                  'Sign in'
                )}
              </Button>
            </Box>
          </Box>

          {/* Version tag */}
          <Typography
            variant="caption"
            sx={{
              display: 'block',
              textAlign: 'center',
              mt: 3,
              color: 'rgba(255,255,255,0.2)',
            }}
          >
            v1.0.0
          </Typography>
        </Container>
      </Box>
    </>
  );
}
