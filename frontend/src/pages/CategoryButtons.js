import React from 'react';
import {
  Box,
  Button,
  Typography,
  Paper,
  useMediaQuery,
  useTheme
} from '@mui/material';
import MusicNoteIcon from '@mui/icons-material/MusicNote';
import TheaterComedyIcon from '@mui/icons-material/TheaterComedy';
import SportsBasketballIcon from '@mui/icons-material/SportsBasketball';
import BusinessCenterIcon from '@mui/icons-material/BusinessCenter';
import SchoolIcon from '@mui/icons-material/School';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import NightlifeIcon from '@mui/icons-material/Nightlife';
import FestivalIcon from '@mui/icons-material/Festival';

const CategoryButtons = ({ onCategorySelect }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const categories = [
    { name: 'Music', icon: <MusicNoteIcon /> },
    { name: 'Theater', icon: <TheaterComedyIcon /> },
    { name: 'Sports', icon: <SportsBasketballIcon /> },
    { name: 'Business', icon: <BusinessCenterIcon /> },
    { name: 'Education', icon: <SchoolIcon /> },
    { name: 'Food', icon: <RestaurantIcon /> },
    { name: 'Nightlife', icon: <NightlifeIcon /> },
    { name: 'Festivals', icon: <FestivalIcon /> }
  ];

  const handleCategoryClick = (category) => {
    if (onCategorySelect) {
      onCategorySelect(category.toLowerCase());
    }
  };

  return (
    <Paper elevation={0} variant="outlined" sx={{ p: 2, mb: 4 }}>
      <Typography variant="h6" gutterBottom>
       Categories
      </Typography>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 1,
          justifyContent: isMobile ? 'center' : 'flex-start'
        }}
      >
        {/* All Button */}
        <Button
          variant="outlined"
          onClick={() => handleCategoryClick('')}
          sx={{
            borderRadius: '20px',
            mb: 1,
            flex: isMobile ? '0 0 calc(50% - 8px)' : 'auto'
          }}
        >
          All
        </Button>

        {categories.map((category) => (
          <Button
            key={category.name}
            variant="outlined"
            startIcon={category.icon}
            onClick={() => handleCategoryClick(category.name)}
            sx={{
              borderRadius: '20px',
              mb: 1,
              flex: isMobile ? '0 0 calc(50% - 8px)' : 'auto',
              textTransform: 'capitalize'
            }}
          >
            {category.name}
          </Button>
        ))}
      </Box>
    </Paper>
  );
};

export default CategoryButtons;
