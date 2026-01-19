import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const LocationMap = ({ location = {} }) => {
  const {
    venue = '',
    address = '',
    city = '',
    state = '',
    country = '',
    zipCode = ''
  } = location;

  const encodedAddress = encodeURIComponent(
    `${venue}, ${address}, ${city}, ${state}, ${country}, ${zipCode}`
  );
  const mapUrl = `https://maps.google.com/maps?q=${encodedAddress}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  return (
    <Paper elevation={0} variant="outlined" sx={{ mb: 3 }}>
      <Box sx={{ position: 'relative', width: '100%', height: 0, paddingBottom: '56.25%' }}>
        <iframe
          title="Event Location"
          src={mapUrl}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            border: 0
          }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </Box>
      <Box sx={{ p: 2 }}>
        <Typography variant="subtitle1" fontWeight="bold">
          {venue}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {address}, {city}, {state}, {country} {zipCode}
        </Typography>
      </Box>
    </Paper>
  );
};

export default LocationMap;
