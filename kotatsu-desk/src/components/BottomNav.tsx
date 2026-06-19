import { BottomNavigation, BottomNavigationAction, Paper } from '@mui/material';
import HistoryIcon from '@mui/icons-material/History';
import FavoriteIcon from '@mui/icons-material/Favorite';
import ExploreIcon from '@mui/icons-material/Explore';
import DynamicFeedIcon from '@mui/icons-material/DynamicFeed';
import SettingsIcon from '@mui/icons-material/Settings';
import { useLocation, useNavigate } from 'react-router-dom';

const tabs = [
  { label: 'History', value: '/history', icon: <HistoryIcon /> },
  { label: 'Favorites', value: '/favorites', icon: <FavoriteIcon /> },
  { label: 'Explore', value: '/explore', icon: <ExploreIcon /> },
  { label: 'Feed', value: '/feed', icon: <DynamicFeedIcon /> },
  { label: 'More', value: '/settings', icon: <SettingsIcon /> },
];

export function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  const currentTab =
    tabs.find((tab) => location.pathname.startsWith(tab.value))?.value ?? '/favorites';

  return (
    <Paper elevation={8} square>
      <BottomNavigation
        showLabels
        value={currentTab}
        onChange={(_, value: string) => navigate(value)}
      >
        {tabs.map((tab) => (
          <BottomNavigationAction key={tab.value} label={tab.label} value={tab.value} icon={tab.icon} />
        ))}
      </BottomNavigation>
    </Paper>
  );
}
