import React from 'react';
import { 
  Box, 
  Container, 
  Grid, 
  Typography, 
  IconButton, 
  Link as MuiLink,
  useTheme
} from '@mui/material';
import FacebookIcon from '@mui/icons-material/Facebook';
import InstagramIcon from '@mui/icons-material/Instagram';
import TwitterIcon from '@mui/icons-material/Twitter';
import YouTubeIcon from '@mui/icons-material/YouTube';

const Footer = () => {
  const theme = useTheme();
  
  return (
    <Box
      component="footer"
      sx={{
        bgcolor: 'grey.900',
        color: 'white',
        py: 6,
        mt: 8,
        borderTop: `1px solid ${theme.palette.divider}`,
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={25}>
          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Eventify
            </Typography>
            <Typography variant="body2" color="grey.400">
              Book and host amazing events with ease.
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Quick Links
            </Typography>
            <MuiLink href="/about" color="inherit" display="block" sx={{ mb: 1, '&:hover': { color: 'primary.main' } }}>
              About Us
            </MuiLink>
            <MuiLink href="/contact" color="inherit" display="block" sx={{ mb: 1, '&:hover': { color: 'primary.main' } }}>
              Contact
            </MuiLink>
            <MuiLink href="/events" color="inherit" display="block" sx={{ '&:hover': { color: 'primary.main' } }}>
              Browse Events
            </MuiLink>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Help
            </Typography>
            <MuiLink href="/faq" color="inherit" display="block" sx={{ mb: 1, '&:hover': { color: 'primary.main' } }}>
              FAQ
            </MuiLink>
            <MuiLink href="/support" color="inherit" display="block" sx={{ mb: 1, '&:hover': { color: 'primary.main' } }}>
              Support
            </MuiLink>
            <MuiLink href="/terms" color="inherit" display="block" sx={{ '&:hover': { color: 'primary.main' } }}>
              Terms & Conditions
            </MuiLink>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Follow Us
            </Typography>
            <Box>
              <IconButton href="#" sx={{ color: 'white', '&:hover': { color: 'primary.main' } }}>
                <FacebookIcon fontSize="small" />
              </IconButton>
              <IconButton href="#" sx={{ color: 'white', '&:hover': { color: 'primary.main' } }}>
                <InstagramIcon fontSize="small" />
              </IconButton>
              <IconButton href="#" sx={{ color: 'white', '&:hover': { color: 'primary.main' } }}>
                <TwitterIcon fontSize="small" />
              </IconButton>
            </Box>
          </Grid>
        </Grid>

        <Box textAlign="center" mt={6} pt={4} borderTop={`1px solid ${theme.palette.divider}`}>
          <Typography variant="body2" color="grey.500">
            &copy; {new Date().getFullYear()} Eventify. All rights reserved.
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;