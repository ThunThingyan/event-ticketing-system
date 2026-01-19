import React from 'react';
import { Box, Typography, Button, Container, useMediaQuery, useTheme } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

const HeroBanner = ({ title, subtitle, ctaText, ctaLink, backgroundImage }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  return (
    <Box 
      sx={{
        position: 'relative',
        height: isMobile ? '300px' : '500px',
        mb: 6,
        backgroundImage: `url(${backgroundImage || '/images/hero-background.jpg'})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        display: 'flex',
        alignItems: 'center',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
        }
      }}
    >
      <Container maxWidth="md" sx={{ position: 'relative', zIndex: 1, color: 'white', textAlign: 'center' }}>
        <Typography 
          variant={isMobile ? 'h4' : 'h2'} 
          component="h1" 
          gutterBottom
          sx={{ 
            fontWeight: 'bold',
            textShadow: '2px 2px 4px rgba(0,0,0,0.5)'
          }}
        >
          {title || 'Find Your Next Experience'}
        </Typography>
        <Typography 
          variant={isMobile ? 'body1' : 'h6'} 
          paragraph
          sx={{ 
            mb: 4,
            maxWidth: '80%',
            mx: 'auto',
            textShadow: '1px 1px 2px rgba(0,0,0,0.5)'
          }}
        >
          {subtitle || 'Discover and book tickets for the hottest events in your area'}
        </Typography>
        {ctaText && (
          <Button 
            variant="contained" 
            size="large" 
            component={RouterLink} 
            to={ctaLink || '/events'}
            sx={{ 
              px: 4, 
              py: 1.5,
              fontSize: isMobile ? '1rem' : '1.1rem'
            }}
          >
            {ctaText}
          </Button>
        )}
      </Container>
    </Box>
  );
};

export default HeroBanner;