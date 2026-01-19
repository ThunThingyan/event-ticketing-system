import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Tabs,
  Tab,
  Paper,
  useTheme,
  Button,
  CircularProgress
} from '@mui/material';
import api from '../services/api';
import BookingCard from '../components/booking/BookingCard';
import AlertMessage from '../components/common/AlertMessage';

const MyBookingsPage = () => {
  const theme = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [alert, setAlert] = useState(null);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const token = localStorage.getItem('token');
        console.log('Current token:', token);
        
        if (!token) {
          throw new Error('No authentication token found');
        }

        const response = await api.get('/bookings/my-bookings', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        console.log('API Response:', response.data);
        
        if (!Array.isArray(response.data)) {
          throw new Error('Invalid data format received from server');
        }

        // Handle newly completed bookings from payment flow
        if (location.state?.bookingData) {
          console.log('New booking data from payment:', location.state.bookingData);
          
          // Update existing booking or add new one
          const updatedBookings = [...response.data];
          const bookingIndex = updatedBookings.findIndex(b => 
            b._id === location.state.bookingData._id
          );
          
          if (bookingIndex >= 0) {
            updatedBookings[bookingIndex] = location.state.bookingData;
          } else {
            updatedBookings.unshift(location.state.bookingData);
          }
          
          setBookings(updatedBookings);
        } else {
          setBookings(response.data);
        }
        
        // Show success message if redirected from booking/payment
        if (location.state?.success) {
          setAlert({
            type: 'success',
            message: location.state.message || 'Booking completed successfully!'
          });
          
          // Clear location state to prevent showing again
          navigate(location.pathname, { replace: true, state: {} });
        }
      } catch (err) {
        console.error('Failed to load bookings:', {
          error: err.message,
          response: err.response?.data,
          status: err.response?.status
        });

        if (err.response?.status === 401) {
          // Token is invalid or expired
          localStorage.removeItem('token');
          setError('Your session has expired. Please login again.');
          navigate('/login', { state: { from: location.pathname } });
        } else {
          setError(err.response?.data?.message || 
                  err.message || 
                  'Failed to load bookings. Please try again later.');
        }
        setBookings([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [location, navigate]);

  const handleCancelBooking = async (bookingId) => {
    try {
      setCancellingId(bookingId);
      
      // Verify we have a token
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      await api.put(`/bookings/${bookingId}/cancel`, {}, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      // Update local state
      setBookings(prev => 
        prev.map(booking =>
          booking._id === bookingId
            ? { ...booking, status: 'cancelled' }
            : booking
        )
      );
      
      setAlert({
        type: 'success',
        message: 'Booking cancelled successfully'
      });
    } catch (err) {
      console.error('Cancel booking error:', err);
      
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 
                err.message || 
                'Failed to cancel booking'
      });

      if (err.response?.status === 401) {
        localStorage.removeItem('token');
        navigate('/login');
      }
    } finally {
      setCancellingId(null);
    }
  };

  const handleViewTickets = (bookingId) => {
    navigate(`/bookings/${bookingId}/tickets`);
  };

  // Safely filter bookings
  const filteredBookings = bookings.filter(booking => {
    if (!booking?.event?.date) return false;
    
    const now = new Date();
    const eventDate = new Date(booking.event.date);
    const isCancelled = booking.status === 'cancelled';

    switch (activeTab) {
      case 'upcoming':
        return eventDate >= now && !isCancelled;
      case 'past':
        return eventDate < now && !isCancelled;
      case 'cancelled':
        return isCancelled;
      default:
        return true;
    }
  });

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleRefresh = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await api.get('/bookings/my-bookings', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setBookings(response.data);
    } catch (err) {
      console.error('Error refreshing bookings:', err);
      setAlert({
        type: 'error',
        message: 'Failed to refresh bookings'
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center',
        minHeight: '50vh'
      }}>
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold">
          My Bookings
        </Typography>
        <Button 
          variant="outlined" 
          onClick={handleRefresh}
          sx={{ textTransform: 'none' }}
        >
          Refresh Bookings
        </Button>
      </Box>

      {alert && (
        <AlertMessage
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
          sx={{ mb: 3 }}
        />
      )}

      <Paper elevation={0} sx={{ mb: 4, borderRadius: theme.shape.borderRadius }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant="fullWidth"
          sx={{
            '& .MuiTabs-indicator': {
              height: 3,
              backgroundColor: theme.palette.primary.main
            }
          }}
        >
          <Tab 
            label="Upcoming" 
            value="upcoming" 
            sx={{ textTransform: 'none' }}
          />
          <Tab 
            label="Past" 
            value="past" 
            sx={{ textTransform: 'none' }}
          />
          <Tab 
            label="Cancelled" 
            value="cancelled" 
            sx={{ textTransform: 'none' }}
          />
        </Tabs>
      </Paper>

      {error ? (
        <Paper elevation={0} sx={{ p: 3, textAlign: 'center' }}>
          <Typography color="error" gutterBottom>
            {error}
          </Typography>
          <Button 
            variant="contained" 
            onClick={handleRefresh}
            sx={{ mt: 2 }}
          >
            Refresh Page
          </Button>
        </Paper>
      ) : filteredBookings.length === 0 ? (
        <Paper elevation={0} sx={{ p: 6, textAlign: 'center' }}>
          <Typography variant="h6" gutterBottom>
            No bookings found
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            {activeTab === 'upcoming'
              ? "You don't have any upcoming bookings"
              : activeTab === 'past'
              ? "You don't have any past bookings"
              : "You don't have any cancelled bookings"}
          </Typography>
          <Button 
            variant="contained" 
            onClick={() => navigate('/events')}
            size="large"
          >
            Browse Events
          </Button>
        </Paper>
      ) : (
        <Box sx={{ '& > *:not(:last-child)': { mb: 3 } }}>
          {filteredBookings.map((booking) => (
            <BookingCard
              key={booking._id}
              booking={booking}
              onViewTickets={() => handleViewTickets(booking._id)}
              onCancelBooking={() => handleCancelBooking(booking._id)}
              isCancelling={cancellingId === booking._id}
              showCancel={
                booking.status !== 'cancelled' && 
                new Date(booking.event.date) > new Date()
              }
            />
          ))}
        </Box>
      )}
    </Container>
  );
};

export default MyBookingsPage;