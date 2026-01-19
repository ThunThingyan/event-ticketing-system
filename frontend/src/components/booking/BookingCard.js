import React from 'react';
import PropTypes from 'prop-types';
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Box,
  Chip,
  Button,
  Divider,
  useTheme,
  CircularProgress
} from '@mui/material';
import { format, isPast } from 'date-fns';

const BookingCard = ({ booking, onViewTickets, onCancelBooking, isCancelling, showCancel }) => {
  const theme = useTheme();

  // Safely access nested properties
  const event = booking?.event || {};
  const attendees = booking?.attendees || [];

  const eventDate = event?.date ? new Date(event.date) : null;
  const isEventPast = eventDate && isPast(eventDate);

  const formattedDate = eventDate 
    ? format(eventDate, 'EEEE, MMMM d, yyyy')
    : 'Date not available';

  const formattedTime = event?.time || (eventDate
    ? format(eventDate, 'h:mm a')
    : 'Time not available');

  const getStatusColor = () => {
    if (booking?.status === 'cancelled') return 'error';
    if (isEventPast) return 'default';
    return 'success';
  };

  const getStatusText = () => {
    if (booking?.status === 'cancelled') return 'Cancelled';
    if (isEventPast) return 'Completed';
    return 'Confirmed';
  };

  const venue = event?.venue || 'Unknown Venue';

  const formattedLocation = event?.location
    ? [
        event.location.address,
        event.location.city,
        event.location.state,
        event.location.country,
        event.location.zipCode
      ]
        .filter(Boolean)
        .join(', ')
    : 'Unknown Location';

  const totalTickets = booking?.quantity || attendees.length || 0;
  const imageSrc = event?.image || '/images/event-placeholder.jpg';

  return (
    <Card sx={{ 
      mb: 3, 
      display: 'flex', 
      flexDirection: { xs: 'column', md: 'row' },
      overflow: 'hidden',
      borderRadius: theme.shape.borderRadius
    }}>
      {/* Event Image */}
      <Box 
        sx={{ 
          width: { xs: '100%', md: 240 },
          height: { xs: 200, md: 'auto' },
          position: 'relative',
          backgroundImage: `url(${imageSrc})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      />
      
      {/* Content */}
      <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
        <CardContent sx={{ flex: '1 0 auto', p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Typography variant="h6" fontWeight="bold" component="div">
              {event.title || 'Untitled Event'}
            </Typography>
            <Chip 
              label={getStatusText()} 
              color={getStatusColor()} 
              size="small"
              sx={{ fontWeight: 500 }}
            />
          </Box>
          
          <Typography variant="body1" color="text.secondary" paragraph>
            <strong>Date:</strong> {formattedDate} at {formattedTime}
          </Typography>
          
          <Typography variant="body1" color="text.secondary" paragraph>
            <strong>Venue:</strong> {venue}
          </Typography>
          
          <Typography variant="body1" color="text.secondary" paragraph>
            <strong>Location:</strong> {formattedLocation}
          </Typography>
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body1" sx={{ fontWeight: 500 }}>
              {totalTickets} {totalTickets === 1 ? 'Ticket' : 'Tickets'} • {booking?.ticketType}
            </Typography>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                Booking Ref: {booking?.bookingReference || 'N/A'}
              </Typography>
            </Box>
          </Box>
        </CardContent>
        
        <Divider />
        
        <CardActions sx={{ p: 2, justifyContent: 'flex-end', gap: 1 }}>
          {showCancel && (
            <Button
              variant="outlined"
              color="error"
              onClick={onCancelBooking}
              disabled={isCancelling}
              startIcon={isCancelling ? <CircularProgress size={20} /> : null}
              sx={{ textTransform: 'none' }}
            >
              {isCancelling ? 'Cancelling...' : 'Cancel Booking'}
            </Button>
          )}
          <Button
            variant="contained"
            onClick={onViewTickets}
            sx={{ textTransform: 'none' }}
          >
            View Tickets
          </Button>
        </CardActions>
      </Box>
    </Card>
  );
};

BookingCard.propTypes = {
  booking: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    event: PropTypes.shape({
      title: PropTypes.string,
      date: PropTypes.string,
      time: PropTypes.string,
      venue: PropTypes.string,
      location: PropTypes.object,
      image: PropTypes.string
    }),
    attendees: PropTypes.array,
    quantity: PropTypes.number,
    bookingReference: PropTypes.string,
    status: PropTypes.string,
    ticketType: PropTypes.string
  }).isRequired,
  onViewTickets: PropTypes.func.isRequired,
  onCancelBooking: PropTypes.func.isRequired,
  isCancelling: PropTypes.bool,
  showCancel: PropTypes.bool
};

BookingCard.defaultProps = {
  isCancelling: false,
  showCancel: false,
  booking: {
    event: {},
    attendees: []
  }
};

export default BookingCard;