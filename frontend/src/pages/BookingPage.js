import React, { useState, useEffect, useContext } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Container,
  Paper,
  Grid,
  useTheme
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PersonIcon from '@mui/icons-material/Person';
import api from '../services/api';
import { AuthContext } from '../components/Auth/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import BookingSummary from '../components/booking/BookingSummary';
import AttendeeForm from '../components/booking/AttendeeForm';
import SeatMap from '../components/booking/SeatMap'; 

const BookingPage = () => {
  const theme = useTheme();
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attendees, setAttendees] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);

  const ticketType = location.state?.ticketType;
  const quantity = location.state?.quantity || 1;
  const price = location.state?.price;

  useEffect(() => {
    if (!ticketType || !price) {
      navigate(`/events/${id}`);
      return;
    }

    const fetchEvent = async () => {
      try {
        const response = await api.get(`/events/${id}`);
        setEvent(response.data);
      } catch (err) {
        setError('Failed to load event details');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id, ticketType, price, navigate]);

  const handleToggleSeat = (label) => {
    if (selectedSeats.includes(label)) {
      setSelectedSeats((prev) => prev.filter((s) => s !== label));
    } else {
      if (selectedSeats.length < quantity) {
        setSelectedSeats((prev) => [...prev, label]);
      } else {
        alert(`You can select up to ${quantity} seats`);
      }
    }
  };

  const handleProceedToCheckout = (finalAttendees) => {
    if (selectedSeats.length !== quantity) {
      return alert(`Please select exactly ${quantity} seat(s)`);
    }

    navigate(`/checkout/${id}`, {
      state: {
        ticketType,
        quantity,
        price,
        totalAmount: price * quantity,
        attendees: finalAttendees || attendees,
        selectedSeats
      }
    });
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <LoadingSpinner />
      </Box>
    );
  }

  if (error || !event) {
    return (
      <Container maxWidth="sm" sx={{ py: 8, textAlign: 'center' }}>
        <Box sx={{ bgcolor: 'background.paper', p: 4, borderRadius: theme.shape.borderRadius }}>
          <Typography variant="h5" color="error" gutterBottom>
            {error || 'Event not found'}
          </Typography>
          <Button variant="contained" onClick={() => navigate('/events')} sx={{ mt: 2 }}>
            Browse Events
          </Button>
        </Box>
      </Container>
    );
  }

  const selectedTicket = event.ticketTypes.find(ticket => ticket.type === ticketType);
  if (!selectedTicket) {
    return (
      <Container maxWidth="sm" sx={{ py: 8, textAlign: 'center' }}>
        <Box sx={{ bgcolor: 'background.paper', p: 4, borderRadius: theme.shape.borderRadius }}>
          <Typography variant="h5" color="error" gutterBottom>
            Invalid ticket selection
          </Typography>
          <Button variant="contained" onClick={() => navigate(`/events/${id}`)} sx={{ mt: 2 }}>
            Back to Event
          </Button>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(`/events/${id}`)}
          sx={{ textTransform: 'none' }}
        >
          Back to Event
        </Button>
      </Box>

      <Typography variant="h4" fontWeight="bold" gutterBottom>
        Complete Your Booking
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom sx={{ mb: 4 }}>
        {event.title}
      </Typography>

      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          <Paper elevation={3} sx={{ p: 4, mb: 4, borderRadius: theme.shape.borderRadius }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <PersonIcon color="primary" sx={{ mr: 1 }} />
              <Typography variant="h6" fontWeight="bold">
                Attendee Information
              </Typography>
            </Box>

            <AttendeeForm
              tickets={{ [selectedTicket.type]: { quantity } }}
              onSubmit={(finalAttendees) => {
                setAttendees(finalAttendees);
                handleProceedToCheckout(finalAttendees);
              }}
              onBack={() => navigate(`/events/${id}`)}
            />
          </Paper>

          <Paper elevation={3} sx={{ p: 4, borderRadius: theme.shape.borderRadius }}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              Select Your Seats
            </Typography>
            <SeatMap
              seats={event.seats}
              selectedSeats={selectedSeats}
              onToggle={handleToggleSeat}
            />
            <Typography variant="body2" sx={{ mt: 1 }}>
              {selectedSeats.length}/{quantity} selected
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Box sx={{ position: 'sticky', top: theme.spacing(2) }}>
            <BookingSummary
              event={event}
              tickets={{ [selectedTicket.type]: { quantity, price } }}
              attendees={attendees}
              subtotal={selectedTicket.price * quantity}
              fees={selectedTicket.price * quantity * 0.07}
              total={selectedTicket.price * quantity * 1.07}
              onProceed={() => handleProceedToCheckout(attendees)}
            />
          </Box>
        </Grid>
      </Grid>
    </Container>
  );
};

export default BookingPage;
