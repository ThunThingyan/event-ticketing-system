import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  useTheme
} from '@mui/material';

const AttendeeForm = ({ tickets = {}, onSubmit, onBack }) => {
  const theme = useTheme();
  const [activeStep, setActiveStep] = useState(0);
  const [attendees, setAttendees] = useState([]);

  // Calculate total tickets from the ticket object
  const totalTickets = Object.values(tickets).reduce(
    (sum, t) => sum + (t?.quantity || 0),
    0
  );

  // Update the attendees array when totalTickets changes
  useEffect(() => {
    if (totalTickets > 0) {
      setAttendees((prev) => {
        const updated = [...prev];
        while (updated.length < totalTickets) {
          updated.push({ name: '', email: '' });
        }
        return updated.slice(0, totalTickets); // trim if too long
      });
    } else {
      setAttendees([]); // Reset if no tickets
    }
  }, [totalTickets]);

  const handleChange = (index, field, value) => {
    const updated = [...attendees];
    updated[index] = { ...updated[index], [field]: value };
    setAttendees(updated);
  };

  const handleNext = () => {
    if (activeStep === totalTickets - 1) {
      onSubmit(attendees);
    } else {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (activeStep === 0) {
      onBack();
    } else {
      setActiveStep((prev) => prev - 1);
    }
  };

  const isStepComplete = (step) => {
    const attendee = attendees[step];
    return attendee?.name?.trim() && attendee?.email?.trim();
  };

  if (totalTickets === 0) {
    return (
      <Typography color="text.secondary" sx={{ my: 4 }}>
        No tickets selected.
      </Typography>
    );
  }

  return (
    <Paper
      elevation={3}
      sx={{
        p: 4,
        mb: 4,
        borderRadius: theme.shape.borderRadius,
        backgroundColor: theme.palette.background.paper
      }}
    >
      <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
        Attendee Information
      </Typography>

      <Stepper activeStep={activeStep} orientation="vertical" sx={{ mt: 2 }}>
        {attendees.map((attendee, index) => (
          <Step key={index} completed={isStepComplete(index)}>
            <StepLabel
              sx={{ '& .MuiStepLabel-label': { fontWeight: 500, fontSize: '1rem' } }}
            >
              Attendee {index + 1}
            </StepLabel>
            <StepContent>
              <Box sx={{ my: 2 }}>
                <TextField
                  label="Full Name"
                  fullWidth
                  margin="normal"
                  value={attendee.name}
                  onChange={(e) => handleChange(index, 'name', e.target.value)}
                  required
                  sx={{ mb: 2 }}
                />
                <TextField
                  label="Email"
                  type="email"
                  fullWidth
                  margin="normal"
                  value={attendee.email}
                  onChange={(e) => handleChange(index, 'email', e.target.value)}
                  required
                />
              </Box>
              <Box sx={{ mb: 2, display: 'flex', gap: 2 }}>
                <Button
                  onClick={handleBack}
                  variant="outlined"
                  sx={{ px: 3, textTransform: 'none' }}
                >
                  {index === 0 ? 'Back to Tickets' : 'Back'}
                </Button>
                <Button
                  variant="contained"
                  onClick={handleNext}
                  disabled={!isStepComplete(index)}
                  sx={{ px: 3, textTransform: 'none' }}
                >
                  {index === totalTickets - 1 ? 'Continue to Payment' : 'Next Attendee'}
                </Button>
              </Box>
            </StepContent>
          </Step>
        ))}
      </Stepper>
    </Paper>
  );
};

export default AttendeeForm;
