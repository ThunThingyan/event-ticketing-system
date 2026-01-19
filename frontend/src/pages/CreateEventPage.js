import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container, Typography, Button, Box, Paper, TextField, Select, MenuItem, FormControl,
  InputLabel, Divider, IconButton, Alert, Grid
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import { AuthContext } from '../components/Auth/AuthContext';
import api from '../services/api';

const CreateEventPage = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    image: '',
    date: '',
    time: '',
    venue: '',
    address: '',
    city: '',
    state: '',
    country: '',
    zipCode: '',
    ticketTypes: [{ type: 'General', price: 0, quantity: 0 }],
    tags: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleTicketChange = (index, e) => {
    const { name, value } = e.target;
    const updated = [...formData.ticketTypes];
    updated[index][name] = name === 'type' ? value : Number(value);
    setFormData(prev => ({ ...prev, ticketTypes: updated }));
  };

  const addTicketType = () => {
    setFormData(prev => ({
      ...prev,
      ticketTypes: [...prev.ticketTypes, { type: '', price: 0, quantity: 0 }]
    }));
  };

  const removeTicketType = (index) => {
    const updated = [...formData.ticketTypes];
    updated.splice(index, 1);
    setFormData(prev => ({ ...prev, ticketTypes: updated }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const dateTime = new Date(`${formData.date}T${formData.time}`);
      const tagsArray = formData.tags
        .split(',')
        .map(tag => tag.trim())
        .filter(Boolean);

      const payload = {
        title: formData.title,
        description: formData.description,
        category: formData.category,
        image: formData.image,
        date: dateTime,
        location: {
          venue: formData.venue,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          country: formData.country,
          zipCode: formData.zipCode
        },
        ticketTypes: formData.ticketTypes,
        tags: tagsArray
      };

      const response = await api.post('/events', payload);
      navigate(`/events/${response.data._id}`);
    } catch (err) {
      console.error('Event creation failed:', err);
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user || (user.role !== 'organizer' && user.role !== 'admin')) {
    return (
      <Container sx={{ mt: 4 }}>
        <Alert severity="warning">
          You need to be an organizer or admin to create events.
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>Create Event</Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper component="form" onSubmit={handleSubmit} sx={{ p: 4 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField name="title" label="Title" value={formData.title} onChange={handleChange} fullWidth required />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth required>
              <InputLabel>Category</InputLabel>
              <Select name="category" value={formData.category} onChange={handleChange} label="Category">
                <MenuItem value="Music">Music</MenuItem>
                <MenuItem value="Theater">Theater</MenuItem>
                <MenuItem value="Sports">Sports</MenuItem>
                <MenuItem value="Business">Business</MenuItem>
                <MenuItem value="Education">Education</MenuItem>
                <MenuItem value="Food">Food</MenuItem>
                <MenuItem value="Nightlife">Nightlife</MenuItem>
                <MenuItem value="Festivals">Festivals</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12}>
            <TextField
              name="description"
              label="Description"
              value={formData.description}
              onChange={handleChange}
              fullWidth
              multiline
              rows={3}
              required
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              name="image"
              label="Image URL"
              value={formData.image}
              onChange={handleChange}
              fullWidth
              required
              placeholder="https://source.unsplash.com/800x600/?event"
            />
          </Grid>

          <Grid item xs={6}>
            <TextField name="date" label="Date" type="date" value={formData.date} onChange={handleChange} fullWidth required InputLabelProps={{ shrink: true }} />
          </Grid>
          <Grid item xs={6}>
            <TextField name="time" label="Time" type="time" value={formData.time} onChange={handleChange} fullWidth required InputLabelProps={{ shrink: true }} />
          </Grid>

          <Grid item xs={12}>
            <TextField name="tags" label="Tags (comma separated)" value={formData.tags} onChange={handleChange} fullWidth />
          </Grid>

          <Divider sx={{ width: '100%', my: 2 }} />

          <Grid item xs={6}>
            <TextField name="venue" label="Venue" value={formData.venue} onChange={handleChange} fullWidth required />
          </Grid>
          <Grid item xs={6}>
            <TextField name="address" label="Address" value={formData.address} onChange={handleChange} fullWidth required />
          </Grid>
          <Grid item xs={4}>
            <TextField name="city" label="City" value={formData.city} onChange={handleChange} fullWidth required />
          </Grid>
          <Grid item xs={4}>
            <TextField name="state" label="State" value={formData.state} onChange={handleChange} fullWidth required />
          </Grid>
          <Grid item xs={4}>
            <TextField name="country" label="Country" value={formData.country} onChange={handleChange} fullWidth required />
          </Grid>
          <Grid item xs={4}>
            <TextField name="zipCode" label="Zip Code" value={formData.zipCode} onChange={handleChange} fullWidth required />
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />

        <Typography variant="h6">Ticket Types</Typography>
        {formData.ticketTypes.map((ticket, i) => (
          <Grid container spacing={2} key={i} sx={{ mt: 1 }}>
            <Grid item xs={4}>
              <TextField name="type" label="Type" value={ticket.type} onChange={(e) => handleTicketChange(i, e)} fullWidth required />
            </Grid>
            <Grid item xs={4}>
              <TextField name="price" label="Price" type="number" value={ticket.price} onChange={(e) => handleTicketChange(i, e)} fullWidth required />
            </Grid>
            <Grid item xs={3}>
              <TextField name="quantity" label="Quantity" type="number" value={ticket.quantity} onChange={(e) => handleTicketChange(i, e)} fullWidth required />
            </Grid>
            <Grid item xs={1} sx={{ display: 'flex', alignItems: 'center' }}>
              {formData.ticketTypes.length > 1 && (
                <IconButton color="error" onClick={() => removeTicketType(i)}>
                  <RemoveIcon />
                </IconButton>
              )}
            </Grid>
          </Grid>
        ))}

        <Button startIcon={<AddIcon />} onClick={addTicketType} sx={{ mt: 2 }} variant="outlined">
          Add Ticket Type
        </Button>

        <Box sx={{ mt: 4, textAlign: 'right' }}>
          <Button type="submit" variant="contained" disabled={isSubmitting}>
            {isSubmitting ? 'Creating...' : 'Create Event'}
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default CreateEventPage;
