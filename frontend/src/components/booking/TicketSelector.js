import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Divider,
  Chip,
  IconButton,
  useTheme
} from '@mui/material';
import { Add, Remove } from '@mui/icons-material';

const TicketSelector = ({ ticketTypes, onSelectionChange }) => {
  const theme = useTheme();
  const [tickets, setTickets] = useState(
    ticketTypes.map(ticket => ({
      ...ticket,
      selected: 0
    }))
  );
  
  const handleIncrement = (index) => {
    const updatedTickets = [...tickets];
    if (updatedTickets[index].selected < (updatedTickets[index].quantity - updatedTickets[index].quantitySold)) {
      updatedTickets[index].selected += 1;
      setTickets(updatedTickets);
      onSelectionChange(updatedTickets.filter(ticket => ticket.selected > 0));
    }
  };
  
  const handleDecrement = (index) => {
    const updatedTickets = [...tickets];
    if (updatedTickets[index].selected > 0) {
      updatedTickets[index].selected -= 1;
      setTickets(updatedTickets);
      onSelectionChange(updatedTickets.filter(ticket => ticket.selected > 0));
    }
  };
  
  const getAvailableCount = (ticket) => {
    return ticket.quantity - ticket.quantitySold;
  };
  
  const getTotalAmount = () => {
    return tickets.reduce((total, ticket) => {
      return total + (ticket.selected * ticket.price);
    }, 0);
  };
  
  return (
    <Card sx={{ mb: 3, borderRadius: theme.shape.borderRadius }}>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
          Select Tickets
        </Typography>
        
        {tickets.map((ticket, index) => (
          <Box key={index} sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            py: 2,
            borderBottom: `1px solid ${theme.palette.divider}`,
            '&:last-child': { borderBottom: 'none' }
          }}>
            <Box sx={{ flexGrow: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
                  {ticket.type}
                </Typography>
                {getAvailableCount(ticket) < 10 && (
                  <Chip
                    label={`Only ${getAvailableCount(ticket)} left`}
                    size="small"
                    color="warning"
                    sx={{ ml: 1 }}
                  />
                )}
              </Box>
              <Typography variant="body2" color="text.secondary">
              ₹{ticket.price.toFixed(2)}
              </Typography>
            </Box>
            
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <IconButton
                onClick={() => handleDecrement(index)}
                disabled={ticket.selected === 0}
                size="small"
                sx={{ 
                  border: `1px solid ${theme.palette.divider}`,
                  borderRadius: '50%'
                }}
              >
                <Remove fontSize="small" />
              </IconButton>
              <Typography variant="body1" sx={{ mx: 2, minWidth: 24, textAlign: 'center' }}>
                {ticket.selected}
              </Typography>
              <IconButton
                onClick={() => handleIncrement(index)}
                disabled={getAvailableCount(ticket) <= ticket.selected}
                size="small"
                sx={{ 
                  border: `1px solid ${theme.palette.divider}`,
                  borderRadius: '50%'
                }}
              >
                <Add fontSize="small" />
              </IconButton>
            </Box>
          </Box>
        ))}
        
        {tickets.some(ticket => ticket.selected > 0) && (
          <>
            <Divider sx={{ my: 2 }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2">Subtotal:</Typography>
              <Typography variant="body2">₹{getTotalAmount().toFixed(2)}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2">Service Fee:</Typography>
              <Typography variant="body2">₹{(getTotalAmount() * 0.05).toFixed(2)}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2">Processing Fee:</Typography>
              <Typography variant="body2">₹{(getTotalAmount() * 0.02).toFixed(2)}</Typography>
            </Box>
            <Divider sx={{ my: 1 }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Total:
              </Typography>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              ₹{(getTotalAmount() * 1.07).toFixed(2)}
              </Typography>
            </Box>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default TicketSelector;