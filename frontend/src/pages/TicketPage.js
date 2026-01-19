import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Paper,
  Box,
  Divider,
  useTheme,
  Chip,
  Button,
  CircularProgress
} from '@mui/material';
import API from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { QRCodeCanvas } from 'qrcode.react';
import { AuthContext } from '../components/Auth/AuthContext';
import AlertMessage from '../components/common/AlertMessage';

const TicketPage = () => {
  const { bookingId } = useParams();
  const theme = useTheme();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBookingData = async () => {
      if (!bookingId) {
        setError('No booking ID provided');
        setLoading(false);
        return;
      }

      try {
        console.log('Fetching booking with ID:', bookingId);
        
        // Use the bookings.getById method from your API service
        const response = await API.bookings.getById(bookingId);
        console.log('Booking data received:', response.data);
        
        // Check the structure of the response based on your API
        const bookingData = response.data.booking || response.data;
        
        if (!bookingData || !bookingData.event) {
          throw new Error('Invalid booking data received');
        }
        
        setBooking(bookingData);
      } catch (err) {
        console.error('Failed to fetch booking:', err);
        const errorMsg = err.response?.data?.message || err.message || 'Failed to load ticket details';
        setError(errorMsg);
        
        // If there's no response or data property, it might be a network error
        if (!err.response) {
          setError('Network error. Please check your connection and try again.');
        }
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchBookingData();
    }
  }, [bookingId, user]);

  const handleGoBack = () => {
    navigate('/my-bookings');
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <AlertMessage severity="error" message={error} />
        <Box sx={{ mt: 3, textAlign: 'center' }}>
          <Button 
            variant="contained" 
            onClick={handleGoBack}
          >
            Back to My Bookings
          </Button>
        </Box>
      </Container>
    );
  }

  if (!booking) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Typography variant="h6" gutterBottom align="center">
          Booking not found.
        </Typography>
        <Box sx={{ mt: 3, textAlign: 'center' }}>
          <Button 
            variant="contained" 
            onClick={handleGoBack}
          >
            Back to My Bookings
          </Button>
        </Box>
      </Container>
    );
  }

  const {
    event,
    attendees = [],
    bookingReference,
    status,
    totalAttendees,
    selectedSeats = [],
  } = booking;

  const totalTickets = totalAttendees || attendees.length || 0;

  const fullLocation = [
    event?.venue,
    event?.location?.address,
    event?.location?.city,
    event?.location?.state,
    event?.location?.country,
    event?.location?.zipCode,
  ]
    .filter(Boolean)
    .join(', ');

  const getStatusColor = () => {
    if (status === 'cancelled') return 'error';
    return 'success';
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" gutterBottom fontWeight="bold">
          Your Tickets
        </Typography>
        <Button 
          variant="outlined" 
          onClick={handleGoBack}
          sx={{ textTransform: 'none' }}
        >
          Back to My Bookings
        </Button>
      </Box>

      <Paper elevation={3} sx={{ p: 4, borderRadius: theme.shape.borderRadius }}>
        <Typography variant="h6" gutterBottom>
          {event?.title || 'Event Title Not Available'}
        </Typography>
        
        <Typography variant="body2" color="text.secondary" gutterBottom>
          {event?.date ? new Date(event.date).toLocaleDateString() : 'Date Not Available'} 
          {event?.time ? ` • ${event.time}` : ''}
        </Typography>
        
        <Typography variant="body2" color="text.secondary" gutterBottom>
          {fullLocation || 'Location Not Available'}
        </Typography>

        <Chip
          label={status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Status Unknown'}
          color={getStatusColor()}
          size="small"
          sx={{ mt: 1 }}
        />

        <Divider sx={{ my: 2 }} />

        <Typography variant="subtitle1" gutterBottom>
          Booking Reference: <strong>{bookingReference || 'N/A'}</strong>
        </Typography>

        <Typography variant="body2" gutterBottom>
          Category: <strong>{event?.category || 'General'}</strong>
        </Typography>
        
        <Typography variant="body2" gutterBottom>
          Total Tickets:{' '}
          <strong>
            {totalTickets} {totalTickets === 1 ? 'ticket' : 'tickets'}
          </strong>
        </Typography>

        {selectedSeats && selectedSeats.length > 0 && (
          <>
            <Typography variant="subtitle1" sx={{ mt: 2 }}>
              Selected Seats:
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
              {selectedSeats.map((seat, index) => (
                <Chip key={index} label={seat} color="primary" size="small" />
              ))}
            </Box>
          </>
        )}

        <Typography variant="subtitle1" sx={{ mt: 3 }}>
          Attendees:
        </Typography>
        <Box sx={{ mt: 1 }}>
          {attendees && attendees.length > 0 ? (
            attendees.map((a, i) => (
              <Typography key={i} variant="body2" sx={{ mb: 0.5 }}>
                {a.name || 'Name Not Available'} 
                {a.email ? `(${a.email})` : ''} 
                {a.ticketType ? `- ${a.ticketType}` : ''}
              </Typography>
            ))
          ) : (
            <Typography variant="body2">No attendee information available</Typography>
          )}
        </Box>

        <Box sx={{ mt: 4 }}>
          <Typography variant="subtitle2" gutterBottom>
            QR Code:
          </Typography>
          {bookingReference ? (
            <QRCodeCanvas value={bookingReference} size={128} />
          ) : (
            <Typography variant="body2">QR code not available</Typography>
          )}
        </Box>
      </Paper>
    </Container>
  );
};

export default TicketPage;