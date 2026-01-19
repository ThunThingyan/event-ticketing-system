import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  Divider,
  Box,
  Button,
  useTheme
} from '@mui/material';
import { format } from 'date-fns';

const BookingSummary = ({ event, tickets, attendees = [], subtotal, fees, total, onProceed }) => {
  const theme = useTheme();

  // Safely format date
  const formattedDate = event?.date
    ? (() => {
        try {
          return format(new Date(event.date), 'EEEE, MMMM d, yyyy');
        } catch {
          return 'Invalid Date';
        }
      })()
    : 'Date not available';

  // Safely format time
  const formattedTime = event?.date
    ? (() => {
        try {
          return format(new Date(event.date), 'h:mm a');
        } catch {
          return 'Invalid Time';
        }
      })()
    : 'Time not available';

  // Safe location display
  const fullLocation = [
    event?.venue,
    event?.location?.address,
    event?.location?.city,
    event?.location?.state,
    event?.location?.country,
    event?.location?.zipCode
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <Card
      variant="outlined"
      sx={{
        mb: 3,
        borderRadius: theme.shape.borderRadius,
        boxShadow: theme.shadows[1]
      }}
    >
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
          Booking Summary
        </Typography>

        {event && (
          <Box mb={2}>
            <Typography variant="subtitle1" fontWeight="bold">
              {event.title || 'Untitled Event'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {fullLocation || 'Venue not available'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {formattedDate} at {formattedTime}
            </Typography>
          </Box>
        )}

        <Divider sx={{ my: 2 }} />

        {tickets && (
          <Box mb={2}>
            <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600 }}>
              Tickets
            </Typography>
            <List disablePadding>
              {Object.entries(tickets).map(([type, { quantity, price }]) =>
                quantity > 0 ? (
                  <ListItem
                    key={type}
                    disablePadding
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      mb: 1
                    }}
                  >
                    <Typography variant="body2">
                      {quantity} x {type}
                    </Typography>
                    <Typography variant="body2">
                    ₹{(price * quantity).toFixed(2)}
                    </Typography>
                  </ListItem>
                ) : null
              )}
            </List>
          </Box>
        )}

        {attendees.length > 0 && (
          <Box mb={2}>
            <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600 }}>
              Attendees
            </Typography>
            <List disablePadding>
              {attendees.map((attendee, index) => (
                <ListItem key={index} disablePadding sx={{ mb: 1 }}>
                  <Typography variant="body2">
                    {attendee?.name || `Attendee ${index + 1}`}
                  </Typography>
                </ListItem>
              ))}
            </List>
          </Box>
        )}

        <Divider sx={{ my: 2 }} />

        <Box>
          <Box display="flex" justifyContent="space-between" mb={1}>
            <Typography variant="body2">Subtotal</Typography>
            <Typography variant="body2">₹{subtotal?.toFixed(2) || '0.00'}</Typography>
          </Box>
          <Box display="flex" justifyContent="space-between" mb={1}>
            <Typography variant="body2">Service Fee</Typography>
            <Typography variant="body2">₹{fees?.toFixed(2) || '0.00'}</Typography>
          </Box>
          <Box display="flex" justifyContent="space-between" fontWeight="bold" sx={{ mt: 2 }}>
            <Typography variant="body1">Total</Typography>
            <Typography variant="body1">₹{total?.toFixed(2) || '0.00'}</Typography>
          </Box>
        </Box>

        {/* ✅ Add Proceed Button */}
        {onProceed && (
          <Box mt={3}>
            <Button
              variant="contained"
              color="primary"
              fullWidth
              onClick={onProceed}
              sx={{ textTransform: 'none', py: 1.5 }}
            >
              Proceed to Checkout
            </Button>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default BookingSummary;
