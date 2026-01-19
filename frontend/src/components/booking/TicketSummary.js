import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Divider,
  useTheme
} from '@mui/material';
import { format } from 'date-fns';

const TicketSummary = ({ event, selectedTickets }) => {
  const theme = useTheme();
  
  const getTotalQuantity = () => {
    return selectedTickets.reduce((total, ticket) => total + ticket.selected, 0);
  };
  
  const getTotalAmount = () => {
    return selectedTickets.reduce((total, ticket) => total + (ticket.selected * ticket.price), 0);
  };
  
  return (
    <Card sx={{ 
      mb: 3,
      borderRadius: theme.shape.borderRadius,
      boxShadow: theme.shadows[1]
    }}>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
          Order Summary
        </Typography>
        
        <Box sx={{ mb: 2, pb: 2, borderBottom: `1px solid ${theme.palette.divider}` }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
            {event.title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {format(new Date(event.date), 'EEE, MMM d, yyyy • h:mm a')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {event.venue}, {event.city}
          </Typography>
        </Box>
        
        <Box sx={{ mb: 2 }}>
          {selectedTickets.map((ticket, index) => (
            ticket.selected > 0 && (
              <Box key={index} sx={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                py: 1 
              }}>
                <Typography variant="body2">
                  {ticket.type} x {ticket.selected}
                </Typography>
                <Typography variant="body2">
                ₹{(ticket.price * ticket.selected).toFixed(2)}
                </Typography>
              </Box>
            )
          ))}
        </Box>
        
        <Divider sx={{ my: 1 }} />
        
        <Box sx={{ mb: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Service Fee:
            </Typography>
            <Typography variant="body2" color="text.secondary">
            ₹{(getTotalAmount() * 0.05).toFixed(2)}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Processing Fee:
            </Typography>
            <Typography variant="body2" color="text.secondary">
            ₹{(getTotalAmount() * 0.02).toFixed(2)}
            </Typography>
          </Box>
        </Box>
        
        <Divider sx={{ my: 1 }} />
        
        <Box sx={{ mt: 2 }}>
          <Typography variant="subtitle1" sx={{ 
            display: 'flex', 
            justifyContent: 'space-between',
            fontWeight: 600
          }}>
            <span>
              Total ({getTotalQuantity()} {getTotalQuantity() === 1 ? 'ticket' : 'tickets'}):
            </span>
            <span>₹{(getTotalAmount() * 1.07).toFixed(2)}</span>
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default TicketSummary;