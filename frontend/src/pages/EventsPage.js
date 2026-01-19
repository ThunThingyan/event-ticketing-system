import React, { useState, useEffect } from 'react';
import { Container, Typography, Box, Grid, Paper, Skeleton, Alert, Divider } from '@mui/material';
import EventCard from './EventCard';
import SearchBar from '../components/common/SearchBar';
import EventIcon from '@mui/icons-material/Event';
import api from '../services/api';

const EventsPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await api.get(`/events`);
        const allEvents = res.data;

        const matchesSearch = (event) =>
          searchTerm === '' ||
          event.title.toLowerCase().includes(searchTerm.toLowerCase());

        const filteredEvents = allEvents.filter(matchesSearch);
        setEvents(filteredEvents);
      } catch (err) {
        setError('Failed to fetch events');
        setEvents([]);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, [searchTerm]);

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" fontWeight={700} color="primary" gutterBottom>
          Discover Events
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <EventIcon color="primary" />
          <Typography variant="body1" color="text.secondary">
            Browse by location, category, or date
          </Typography>
        </Box>
        <Divider sx={{ my: 2 }} />
      </Box>

      {/* SearchBar */}
      <Paper elevation={1} sx={{ p: 2, mb: 4 }}>
        <SearchBar
          initialValues={{
            query: '',
            location: '',
            date: null
          }}
          onSearch={({ query }) => {
            setSearchTerm(query || '');
          }}
        />
      </Paper>

      <Grid container spacing={6}>
        {error && (
          <Grid item xs={12}>
            <Alert severity="error">{error}</Alert>
          </Grid>
        )}

        {loading ? (
          [...Array(6)].map((_, i) => (
            <Grid item xs={12} sm={6} md={4} key={i}>
              <Skeleton variant="rectangular" height={500} />
            </Grid>
          ))
        ) : events.length === 0 ? (
          <Grid item xs={12}>
            <Paper sx={{ p: 6, textAlign: 'center' }}>
              <Typography variant="h5">No events found</Typography>
              <Typography color="text.secondary">
                Try changing your search query.
              </Typography>
            </Paper>
          </Grid>
        ) : (
          events.map((event) => (
            <Grid item xs={12} sm={6} md={4} key={event._id} sx={{ minHeight: 500 }}>
              <EventCard event={event} />
            </Grid>
          ))
        )}
      </Grid>
    </Container>
  );
};

export default EventsPage;