import React from 'react';
import { Container, Typography, Box, Divider } from '@mui/material';

const AboutUsPage = () => {
  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        About EventTix
      </Typography>

      <Divider sx={{ mb: 4 }} />

      <Typography variant="body1" paragraph>
        EventTix is a modern and user-friendly event ticketing platform designed to help users discover and book tickets for a wide range of events across the country. From concerts and conferences to workshops and festivals — we bring your favorite events closer to you.
      </Typography>

      <Typography variant="body1" paragraph>
        Our mission is to simplify event management and enhance ticketing experiences for both organizers and attendees. We offer tools for secure bookings, real-time event discovery, and easy check-ins.
      </Typography>

      <Typography variant="body1" paragraph>
        Whether you're attending or organizing — EventTix is your trusted partner in making events memorable and accessible.
      </Typography>
    </Container>
  );
};

export default AboutUsPage;
