import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import api from '../services/api';
import { AuthContext } from '../components/Auth/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import LocationMap from './LocationMap';
import TicketSelector from '../components/booking/TicketSelector';
import SeatMap from '../components/booking/SeatMap';
import {
  Box, Typography, Button, Paper, Grid, Chip, Avatar, Divider,
  useTheme, styled
} from '@mui/material';
import {
  LocationOn as LocationIcon,
  Person as PersonIcon,
  Event as EventIcon,
  Warning as WarningIcon,
  Error as ErrorIcon
} from '@mui/icons-material';

const HeroSection = styled('div')(({ theme, image }) => ({
  height: '400px',
  backgroundImage: `url(${image})`,
  backgroundSize: 'cover',
  backgroundPosition: 'center',
  position: 'relative',
  display: 'flex',
  alignItems: 'flex-end',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.3) 100%)'
  }
}));

const SectionPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  marginBottom: theme.spacing(3),
  borderRadius: theme.shape.borderRadius
}));

const EventDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const theme = useTheme();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [seats, setSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await api.get(`/events/${id}`);
        const eventData = response.data;

        eventData.organizer = eventData.organizer || { name: 'Event Organizer' };
        eventData.location = eventData.location || { 
          venue: '', 
          address: '', 
          city: '', 
          state: '', 
          country: '', 
          zipCode: '' 
        };

        setEvent(eventData);
        setSeats(eventData.seats || []);
      } catch (err) {
        setError('Failed to load event details');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  const handleTicketSelect = (tickets) => {
    if (tickets.length > 0) {
      setSelectedTicket(tickets[0]);
      setQuantity(tickets[0].selected);
    } else {
      setSelectedTicket(null);
      setQuantity(1);
    }
  };

  const handleSeatToggle = (seatLabel) => {
    setSelectedSeats((prev) =>
      prev.includes(seatLabel) ? prev.filter((s) => s !== seatLabel) : [...prev, seatLabel]
    );
  };

  const handleBookNow = () => {
    if (!user) {
      navigate('/login', { state: { from: `/events/${id}` } });
      return;
    }

    if (!selectedTicket) {
      alert('Please select a ticket type');
      return;
    }

    navigate(`/booking/${id}`, {
      state: {
        ticketType: selectedTicket.type,
        quantity,
        price: selectedTicket.price,
        selectedSeats
      },
    });
  };

  if (loading) return <LoadingSpinner />;
  if (error) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <Paper sx={{ p: 4, textAlign: 'center', maxWidth: 500 }}>
          <ErrorIcon color="error" sx={{ fontSize: 48, mb: 2 }} />
          <Typography variant="h5" color="error" gutterBottom>{error}</Typography>
          <Button variant="contained" color="primary" onClick={() => navigate('/events')} sx={{ mt: 2 }}>
            Browse Other Events
          </Button>
        </Paper>
      </Box>
    );
  }

  const eventDate = new Date(event.date);
  const isEventPassed = eventDate < new Date();

  const fullAddress = [
    event.location.venue,
    event.location.address,
    event.location.city,
    event.location.state,
    event.location.country,
    event.location.zipCode,
  ].filter(Boolean).join(', ');

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
      <HeroSection image={event.image}>
        <Box position="relative" width="100%" px={4} pb={6}>
          <Box display="flex" alignItems="center" gap={1} mb={2}>
            <Chip label={event.category} color="primary" size="small" />
            <Box display="flex" alignItems="center" color="common.white">
              <EventIcon fontSize="small" sx={{ mr: 0.5 }} />
              <Typography variant="body2">
                {format(eventDate, 'EEEE, MMMM d, yyyy - h:mm a')}
              </Typography>
            </Box>
          </Box>

          <Typography variant="h3" sx={{ color: 'common.white', mb: 2 }}>{event.title}</Typography>
          <Box display="flex" alignItems="center" color="common.white">
            <LocationIcon fontSize="small" sx={{ mr: 0.5 }} />
            <Typography>{fullAddress}</Typography>
          </Box>
        </Box>
      </HeroSection>

      <Box maxWidth="lg" mx="auto" px={3} py={4}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={7}>
            <SectionPaper elevation={2}>
              <Typography variant="h5" fontWeight="bold" gutterBottom>About This Event</Typography>
              <Typography>{event.description}</Typography>
            </SectionPaper>

            <SectionPaper elevation={2}>
              <Typography variant="h5" fontWeight="bold" gutterBottom>Venue Information</Typography>
              <Typography variant="subtitle1" fontWeight="bold">{event.location.venue}</Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>{fullAddress}</Typography>
              <LocationMap
                venue={event.location.venue}
                address={event.location.address}
                location={`${event.location.city}, ${event.location.state}, ${event.location.country}`}
              />
            </SectionPaper>

            <SectionPaper elevation={2}>
              <Typography variant="h5" fontWeight="bold" gutterBottom>Event Organizer</Typography>
              <Box display="flex" alignItems="center">
                <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}><PersonIcon /></Avatar>
                <Box>
                  <Typography variant="h6" fontWeight="bold">{event.organizer.name}</Typography>
                  <Typography variant="body2" color="text.secondary">Event Organizer</Typography>
                </Box>
              </Box>
            </SectionPaper>
          </Grid>

          <Grid item xs={12} md={5}>
            <Paper elevation={2} sx={{ 
              position: 'sticky',
              top: 16,
              borderRadius: theme.shape.borderRadius,
              minHeight: '600px',
              display: 'flex',
              flexDirection: 'column'
            }}>
              <Box p={3} sx={{ flex: 1 }}>
                <Typography variant="h5" fontWeight="bold" gutterBottom>
                  Tickets & Seating
                </Typography>

                {isEventPassed ? (
                  <Box bgcolor="action.hover" p={2} borderRadius={1} textAlign="center">
                    <WarningIcon color="disabled" sx={{ mb: 1 }} />
                    <Typography color="text.disabled">This event has already passed</Typography>
                  </Box>
                ) : (
                  <>
                    <TicketSelector 
                      ticketTypes={event.ticketTypes} 
                      onSelectionChange={handleTicketSelect} 
                    />

                    {event.seats?.length > 0 && (
                      <Box sx={{ 
                        mt: 3,
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        maxHeight: '400px',
                        overflow: 'hidden',
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: '4px'
                      }}>
                        <Typography variant="subtitle1" sx={{ p: 2, pb: 1 }}>
                          Select Seats
                        </Typography>
                        <Box sx={{ 
                          flex: 1,
                          overflow: 'auto',
                          p: 1
                        }}>
                          <SeatMap 
                            seats={seats}
                            selectedSeats={selectedSeats}
                            onToggle={handleSeatToggle}
                            sx={{
                              width: '100%',
                              minHeight: '300px'
                            }}
                          />
                        </Box>
                        {selectedSeats.length > 0 && (
                          <Typography variant="body2" sx={{ p: 2, pt: 1 }}>
                            Selected: {selectedSeats.join(', ')}
                          </Typography>
                        )}
                      </Box>
                    )}

                    {selectedTicket && (
                      <Box bgcolor="background.paper" p={2} borderRadius={1} border={1} borderColor="divider" mt={3}>
                        <Box display="flex" justifyContent="space-between" mb={1}>
                          <Typography variant="body2">Price:</Typography>
                          <Typography variant="body2">₹{selectedTicket.price.toFixed(2)} × {quantity}</Typography>
                        </Box>
                        <Divider sx={{ my: 1 }} />
                        <Box display="flex" justifyContent="space-between">
                          <Typography variant="subtitle1" fontWeight="bold">Total:</Typography>
                          <Typography variant="h6" color="primary">₹{(selectedTicket.price * quantity).toFixed(2)}</Typography>
                        </Box>
                      </Box>
                    )}

                    <Button
                      fullWidth
                      variant="contained"
                      size="large"
                      onClick={handleBookNow}
                      disabled={!selectedTicket || (event.seats?.length > 0 && selectedSeats.length !== quantity)}
                      sx={{ mt: 2, py: 1.5 }}
                    >
                      {user ? 'Book Now' : 'Login to Book'}
                    </Button>

                    {!user && (
                      <Typography variant="caption" color="text.secondary" textAlign="center" display="block" mt={1}>
                        You need to be logged in to book tickets
                      </Typography>
                    )}
                  </>
                )}
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};

export default EventDetailPage;