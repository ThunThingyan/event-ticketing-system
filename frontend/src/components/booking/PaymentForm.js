import React, { useState } from 'react';
import { 
  Box, 
  Card, 
  CardContent, 
  Typography, 
  TextField, 
  Button, 
  FormControlLabel, 
  Checkbox, 
  Grid, 
  Alert,
  useTheme
} from '@mui/material';

const PaymentForm = ({ total, onSubmit, onBack, processing = false }) => {
  const theme = useTheme();
  const [paymentDetails, setPaymentDetails] = useState({
    cardName: '',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    saveCard: false
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    setPaymentDetails({
      ...paymentDetails,
      [name]: type === 'checkbox' ? checked : value
    });
    
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: null
      });
    }
  };

  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/\D/g, '');
    const matches = v.match(/\d{1,4}/g);
    return matches ? matches.join(' ').substr(0, 19) : '';
  };

  const handleCardNumberChange = (e) => {
    const formattedValue = formatCardNumber(e.target.value);
    setPaymentDetails({
      ...paymentDetails,
      cardNumber: formattedValue
    });
    
    if (errors.cardNumber) {
      setErrors({
        ...errors,
        cardNumber: null
      });
    }
  };

  const formatExpiryDate = (value) => {
    const v = value.replace(/\s+/g, '').replace(/\D/g, '');
    if (v.length <= 2) {
      return v;
    }
    return `${v.substring(0, 2)}/${v.substring(2, 4)}`;
  };

  const handleExpiryDateChange = (e) => {
    const formattedValue = formatExpiryDate(e.target.value);
    setPaymentDetails({
      ...paymentDetails,
      expiryDate: formattedValue
    });
    
    if (errors.expiryDate) {
      setErrors({
        ...errors,
        expiryDate: null
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!paymentDetails.cardName.trim()) {
      newErrors.cardName = 'Name on card is required';
    }
    
    if (!paymentDetails.cardNumber.trim() || paymentDetails.cardNumber.replace(/\s/g, '').length < 16) {
      newErrors.cardNumber = 'Valid card number is required';
    }
    
    if (!paymentDetails.expiryDate.trim() || !paymentDetails.expiryDate.includes('/')) {
      newErrors.expiryDate = 'Valid expiry date is required (MM/YY)';
    }
    
    if (!paymentDetails.cvv.trim() || paymentDetails.cvv.length < 3) {
      newErrors.cvv = 'Valid CVV is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      onSubmit(paymentDetails);
    }
  };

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
          Payment Details
        </Typography>
        
        <Box component="form" onSubmit={handleSubmit} noValidate>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                id="cardName"
                label="Name on Card"
                name="cardName"
                value={paymentDetails.cardName}
                onChange={handleChange}
                error={!!errors.cardName}
                helperText={errors.cardName}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                id="cardNumber"
                label="Card Number"
                name="cardNumber"
                value={paymentDetails.cardNumber}
                onChange={handleCardNumberChange}
                placeholder="1234 5678 9012 3456"
                inputProps={{ maxLength: 19 }}
                error={!!errors.cardNumber}
                helperText={errors.cardNumber}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                required
                fullWidth
                id="expiryDate"
                label="Expiry Date"
                name="expiryDate"
                value={paymentDetails.expiryDate}
                onChange={handleExpiryDateChange}
                placeholder="MM/YY"
                inputProps={{ maxLength: 5 }}
                error={!!errors.expiryDate}
                helperText={errors.expiryDate}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                required
                fullWidth
                id="cvv"
                label="CVV"
                name="cvv"
                type="password"
                value={paymentDetails.cvv}
                onChange={handleChange}
                inputProps={{ maxLength: 4 }}
                error={!!errors.cvv}
                helperText={errors.cvv}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    name="saveCard"
                    color="primary"
                    checked={paymentDetails.saveCard}
                    onChange={handleChange}
                  />
                }
                label="Save this card for future purchases"
              />
            </Grid>
            <Grid item xs={12}>
              <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
                Total to pay: ₹{total?.toFixed(2) || '0.00'}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                By completing this purchase, you agree to our Terms of Service and Privacy Policy.
              </Typography>
            </Grid>
            <Grid item xs={12} sx={{ display: 'flex', gap: 2 }}>
              <Button 
                onClick={onBack}
                variant="outlined"
                sx={{
                  flex: 1,
                  textTransform: 'none'
                }}
              >
                Back
              </Button>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={processing}
                sx={{ 
                  flex: 1,
                  textTransform: 'none',
                  py: 1.5
                }}
              >
                {processing ? 'Processing...' : 'Complete Payment'}
              </Button>
            </Grid>
          </Grid>
        </Box>
      </CardContent>
    </Card>
  );
};

export default PaymentForm;