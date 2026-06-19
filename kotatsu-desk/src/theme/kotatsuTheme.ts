import { createTheme, type ThemeOptions } from '@mui/material/styles';

const kotatsuOrange = '#FF6D00';
const kotatsuOrangeDark = '#E65100';

export const createKotatsuTheme = (mode: 'light' | 'dark') => {
  const options: ThemeOptions = {
    palette: {
      mode,
      primary: {
        main: kotatsuOrange,
        dark: kotatsuOrangeDark,
        contrastText: '#FFFFFF',
      },
      secondary: {
        main: mode === 'dark' ? '#FFB74D' : '#FF8F00',
      },
      background: {
        default: mode === 'dark' ? '#121212' : '#FFFBFE',
        paper: mode === 'dark' ? '#1E1E1E' : '#FFFFFF',
      },
    },
    shape: {
      borderRadius: 16,
    },
    typography: {
      fontFamily: '"Google Sans Flex", "Roboto", "Helvetica", "Arial", sans-serif',
      h5: { fontWeight: 600 },
      h6: { fontWeight: 600 },
    },
    components: {
      MuiBottomNavigation: {
        styleOverrides: {
          root: {
            height: 72,
            borderTop: mode === 'dark' ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(0,0,0,0.06)',
          },
        },
      },
      MuiBottomNavigationAction: {
        styleOverrides: {
          root: {
            minWidth: 0,
            padding: '8px 0',
            '&.Mui-selected': {
              fontSize: '0.75rem',
            },
          },
          label: {
            fontSize: '0.7rem',
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            boxShadow: mode === 'dark' ? 'none' : '0 1px 3px rgba(0,0,0,0.08)',
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
      MuiFab: {
        styleOverrides: {
          root: {
            textTransform: 'none',
          },
        },
      },
    },
  };

  return createTheme(options);
};
