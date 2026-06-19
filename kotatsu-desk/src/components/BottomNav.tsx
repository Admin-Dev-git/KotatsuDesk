import { Box, Paper, Typography } from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import AccessTimeFilledIcon from '@mui/icons-material/WatchLater'; // Using WatchLater as filled clock
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import ExploreOutlinedIcon from '@mui/icons-material/ExploreOutlined';
import ExploreIcon from '@mui/icons-material/Explore';
import RssFeedIcon from '@mui/icons-material/RssFeed';
import EmojiObjectsOutlinedIcon from '@mui/icons-material/EmojiObjectsOutlined';
import EmojiObjectsIcon from '@mui/icons-material/EmojiObjects';
import { useLocation, useNavigate } from 'react-router-dom';

const tabs = [
  { label: 'History', value: '/history', icon: <AccessTimeIcon />, activeIcon: <AccessTimeFilledIcon /> },
  { label: 'Favorites', value: '/favorites', icon: <FavoriteBorderIcon />, activeIcon: <FavoriteIcon /> },
  { label: 'Explore', value: '/explore', icon: <ExploreOutlinedIcon />, activeIcon: <ExploreIcon /> },
  { label: 'Feed', value: '/feed', icon: <RssFeedIcon />, activeIcon: <RssFeedIcon /> },
  { label: 'More', value: '/settings', icon: <EmojiObjectsOutlinedIcon />, activeIcon: <EmojiObjectsIcon /> },
];

export function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  const currentTab =
    tabs.find((tab) => location.pathname.startsWith(tab.value))?.value ?? '/favorites';

  return (
    <Paper 
      elevation={0} 
      square 
      sx={{ 
        bgcolor: '#000000', 
        borderTop: '1px solid rgba(255,255,255,0.08)',
        pb: 'safe-area-inset-bottom',
      }}
    >
      <Box sx={{ display: 'flex', height: 80, alignItems: 'center', justifyContent: 'space-around', px: 1 }}>
        {tabs.map((tab) => {
          const isActive = currentTab === tab.value;
          return (
            <Box
              key={tab.value}
              onClick={() => navigate(tab.value)}
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                flex: 1,
                height: '100%',
                cursor: 'pointer',
                color: isActive ? '#fff' : 'rgba(255,255,255,0.5)',
                transition: 'color 0.2s',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: isActive ? 'rgba(255,109,0,0.15)' : 'transparent',
                  color: isActive ? '#FF6D00' : 'inherit',
                  borderRadius: '16px',
                  px: 2.5,
                  py: 0.5,
                  mb: 0.5,
                  transition: 'background-color 0.2s',
                }}
              >
                {isActive ? tab.activeIcon : tab.icon}
              </Box>
              <Typography variant="caption" sx={{ fontSize: '0.7rem', fontWeight: isActive ? 600 : 500 }}>
                {tab.label}
              </Typography>
            </Box>
          );
        })}
      </Box>
    </Paper>
  );
}
