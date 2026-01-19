import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Grid,
  Button,
  Paper,
  useTheme
} from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import api from '../services/api';
import EventCard from './EventCard';
import HeroBanner from '../components/common/HeroBanner';
import CategoryButtons from './CategoryButtons';
import SearchBar from '../components/common/SearchBar';
import LoadingSpinner from '../components/common/LoadingSpinner';

const HomePage = () => {
  const theme = useTheme();
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const featuredRes = await api.get('/events');
      const upcomingRes = await api.get('/events');

      const filterEvents = (events) =>
        events.filter((event) => {
          const matchesSearch =
            searchTerm === '' ||
            event.title.toLowerCase().includes(searchTerm.toLowerCase());
          const matchesCategory =
            selectedCategory === '' || event.category === selectedCategory;
          return matchesSearch && matchesCategory;
        });

      setFeaturedEvents(filterEvents(featuredRes.data.slice(0, 6)));
      setUpcomingEvents(filterEvents(upcomingRes.data.slice(0, 8)));
    } catch (err) {
      console.error(err);
      setError('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [searchTerm, selectedCategory]);

  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <LoadingSpinner />
      </Box>
    );
  }

  return (
    <Box>
      <HeroBanner />

      {/* Search & Category Filters */}
      <Box sx={{ bgcolor: 'background.paper', py: 4, px: 2 }}>
        <SearchBar fullWidth onSearch={handleSearch} />
        <Box sx={{ mt: 3 }}>
          {/* ✅ FIXED PROP NAME */}
          <CategoryButtons fullWidth onCategorySelect={handleCategorySelect} />
        </Box>
      </Box>

      {/* Featured Events */}
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography variant="h4" fontWeight="bold">
            Featured Events
          </Typography>
          <Button
            component={Link}
            to="/events"
            endIcon={<ArrowForwardIcon />}
            sx={{ textTransform: 'none' }}
          >
            View All
          </Button>
        </Box>

        {error ? (
          <Paper elevation={0} sx={{ p: 3, textAlign: 'center' }}>
            <Typography color="error">{error}</Typography>
          </Paper>
        ) : featuredEvents.length === 0 ? (
          <Paper elevation={0} sx={{ p: 6, textAlign: 'center' }}>
            <Typography color="text.secondary">
              No featured events available at the moment.
            </Typography>
          </Paper>
        ) : (
          <Grid container spacing={3}>
            {featuredEvents.map((event) => (
              <Grid item key={event._id} xs={12} sm={6} md={4}>
                <EventCard event={event} />
              </Grid>
            ))}
          </Grid>
        )}
      </Container>

      {/* Upcoming Events */}
      <Box sx={{ py: 6, bgcolor: 'grey.50' }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
            <Typography variant="h4" fontWeight="bold">
              Upcoming Events
            </Typography>
            <Button
              component={Link}
              to="/events?status=upcoming"
              endIcon={<ArrowForwardIcon />}
              sx={{ textTransform: 'none' }}
            >
              View All
            </Button>
          </Box>

          {error ? (
            <Paper elevation={0} sx={{ p: 3, textAlign: 'center' }}>
              <Typography color="error">{error}</Typography>
            </Paper>
          ) : upcomingEvents.length === 0 ? (
            <Paper elevation={0} sx={{ p: 6, textAlign: 'center' }}>
              <Typography color="text.secondary">
                No upcoming events available at the moment.
              </Typography>
            </Paper>
          ) : (
            <Grid container spacing={3}>
              {upcomingEvents.map((event) => (
                <Grid item key={event._id} xs={12} sm={6} md={4} lg={3}>
                  <EventCard event={event} compact />
                </Grid>
              ))}
            </Grid>
          )}
        </Container>
      </Box>

      {/* CTA Section */}
      <Box sx={{ py: 8, bgcolor: 'primary.main', color: 'white' }}>
        <Container maxWidth="md" sx={{ textAlign: 'center' }}>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Ready to Host Your Own Event?
          </Typography>
          <Typography variant="body1" paragraph sx={{ mb: 4 }}>
            Join thousands of event organizers who are using EventTix to manage their events and reach more attendees.
          </Typography>
          <Button
            component={Link}
            to="/register"
            variant="contained"
            color="secondary"
            size="large"
            sx={{ px: 4, py: 1.5 }}
          >
            Get Started
          </Button>
        </Container>
      </Box>
    </Box>
  );
};

export default HomePage;
