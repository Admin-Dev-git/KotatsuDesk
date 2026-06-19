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
        default: mode === 'dark' ? '#000000' : '#FFFBFE',
        paper: mode === 'dark' ? '#111111' : '#FFFFFF',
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
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            transition: 'background-color 0.3s ease',
            '&::-webkit-scrollbar': {
              width: '6px',
              height: '6px',
            },
            '&::-webkit-scrollbar-track': {
              background: mode === 'dark' ? '#111111' : '#F5F5F5',
            },
            '&::-webkit-scrollbar-thumb': {
              background: mode === 'dark' ? '#333333' : '#CCCCCC',
              borderRadius: '3px',
            },
            '&::-webkit-scrollbar-thumb:hover': {
              background: mode === 'dark' ? '#555555' : '#AAAAAA',
            },
          },
          '*': {
            '&::-webkit-scrollbar': {
              width: '6px',
              height: '6px',
            },
            '&::-webkit-scrollbar-track': {
              background: mode === 'dark' ? '#111111' : '#F5F5F5',
            },
            '&::-webkit-scrollbar-thumb': {
              background: mode === 'dark' ? '#333333' : '#CCCCCC',
              borderRadius: '3px',
            },
            '&::-webkit-scrollbar-thumb:hover': {
              background: mode === 'dark' ? '#555555' : '#AAAAAA',
            },
          },
        },
      },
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
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none' as const,
          },
          containedPrimary: {
            boxShadow: 'none',
            transition: 'background-color 0.2s ease, transform 0.1s ease',
            '&:hover': {
              boxShadow: 'none',
              transform: 'scale(1.02)',
            },
            '&:active': {
              transform: 'scale(0.98)',
            },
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
      MuiSwitch: {
        styleOverrides: {
          switchBase: {
            '&.Mui-checked': {
              color: kotatsuOrange,
              '& + .MuiSwitch-track': {
                backgroundColor: kotatsuOrange,
                opacity: 0.5,
              },
            },
          },
          track: {
            backgroundColor: mode === 'dark' ? '#555555' : '#CCCCCC',
            opacity: 1,
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            '&:hover': {
              backgroundColor: mode === 'dark'
                ? 'rgba(255, 109, 0, 0.08)'
                : 'rgba(255, 109, 0, 0.04)',
            },
            '&.Mui-selected': {
              backgroundColor: mode === 'dark'
                ? 'rgba(255, 109, 0, 0.16)'
                : 'rgba(255, 109, 0, 0.08)',
              '&:hover': {
                backgroundColor: mode === 'dark'
                  ? 'rgba(255, 109, 0, 0.24)'
                  : 'rgba(255, 109, 0, 0.12)',
              },
            },
          },
        },
      },
    },
  };

  return createTheme(options);
};
