// src/components/booking/SeatMap.js
import React from 'react';
import { Box, Button, Tooltip } from '@mui/material';

const SeatMap = ({ seats, selectedSeats, onToggle }) => {
  const handleClick = (seatLabel) => {
    onToggle(seatLabel);
  };

  return (
    <Box
      display="grid"
      gridTemplateColumns="repeat(10, 1fr)"
      gap={1}
      justifyItems="center"
    >
      {seats.map((seat) => {
        const isSelected = selectedSeats.includes(seat.label);
        const isBooked = seat.isBooked;

        return (
          <Tooltip
            key={seat.label}
            title={isBooked ? 'Booked' : isSelected ? 'Selected' : 'Available'}
          >
            <span>
              <Button
                variant={isBooked ? 'outlined' : isSelected ? 'contained' : 'outlined'}
                color={isBooked ? 'error' : isSelected ? 'primary' : 'inherit'}
                disabled={isBooked}
                onClick={() => handleClick(seat.label)}
                size="small"
                sx={{ width: 40, height: 40, minWidth: 0 }}
              >
                {seat.label}
              </Button>
            </span>
          </Tooltip>
        );
      })}
    </Box>
  );
};

export default SeatMap;
