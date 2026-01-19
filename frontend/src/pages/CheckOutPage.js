import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { 
  Container, 
  Typography, 
  Button, 
  Box, 
  Paper, 
  Grid,
  useTheme
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import api from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import BookingSummary from '../components/booking/BookingSummary';
import PaymentForm from '../components/booking/PaymentForm';

const CheckoutPage = () => {
  const theme = useTheme();
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(false);

  // ✅ Pull booking state from previous page
  const { ticketType, quantity, price, totalAmount, attendees, selectedSeats } = location.state || {};

  useEffect(() => {
    // ✅ Prevent navigation if critical data is missing
    if (!ticketType || !quantity || !attendees || !selectedSeats) {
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
  }, [id, ticketType, quantity, attendees, selectedSeats, navigate]);

  const handlePayment = async (paymentDetails) => {
    try {
      setProcessing(true);

      await new Promise((resolve) => setTimeout(resolve, 1000)); // simulate payment delay

      // ✅ Build full booking payload
      const bookingData = {
        eventId: id,
        ticketType,
        quantity,
        paymentId: `mock_${Date.now()}`,
        attendees,
        selectedSeats
      };

      const response = await api.bookings.create(bookingData);

      navigate('/my-bookings', {
        state: {
          bookingId: response.data.booking._id,
          success: true,
          message: 'Booking completed successfully!'
        }
      });
    } catch (err) {
      console.error('Payment error:', err);
      setError('Payment failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <LoadingSpinner />;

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

  const selectedTicket = event.ticketTypes.find((t) => t.type === ticketType);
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
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)} sx={{ textTransform: 'none' }}>
          Back
        </Button>
      </Box>

      <Typography variant="h4" fontWeight="bold" gutterBottom>
        Checkout
      </Typography>

      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          <Paper elevation={3} sx={{ p: 4, borderRadius: theme.shape.borderRadius }}>
            <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ mb: 3 }}>
              Payment Information
            </Typography>
            <PaymentForm
              total={totalAmount}
              onSubmit={handlePayment}
              onBack={() => navigate(-1)}
              processing={processing}
            />
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Box sx={{ position: 'sticky', top: theme.spacing(2) }}>
            <BookingSummary
              event={event}
              tickets={{ [ticketType]: { quantity, price } }}
              attendees={attendees}
              subtotal={price * quantity}
              fees={price * quantity * 0.07}
              total={price * quantity * 1.07}
            />
          </Box>
        </Grid>
      </Grid>
    </Container>
  );
};

export default CheckoutPage;
