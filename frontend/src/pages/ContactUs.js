import React from 'react';
import {
  Container,
  Typography,
  Box,
  TextField,
  Button,
  Paper,
  Divider
} from '@mui/material';

const ContactUsPage = () => {
  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        Contact Us
      </Typography>

      <Divider sx={{ mb: 4 }} />

      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="body1" sx={{ mb: 2 }}>
          We'd love to hear from you! Fill out the form below and our team will get back to you shortly.
        </Typography>

        <Box component="form" noValidate autoComplete="off" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField label="Name" variant="outlined" fullWidth required />
          <TextField label="Email" variant="outlined" type="email" fullWidth required />
          <TextField label="Message" variant="outlined" multiline rows={4} fullWidth required />
          <Button variant="contained" color="primary" sx={{ mt: 2 }}>
            Submit
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default ContactUsPage;
