import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Card,
  CardMedia,
  CardContent,
  CardActionArea,
  Typography,
  Box,
  Chip,
  useTheme
} from '@mui/material';
import { format } from 'date-fns';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import LocationOnIcon from '@mui/icons-material/LocationOn';

const EventCard = ({ event, compact = false }) => {
  const theme = useTheme();
  const {
    _id,
    title = 'Untitled Event',
    image = '/images/event-placeholder.jpg',
    date,
    location = {},
    category = 'General',
    ticketTypes = []
  } = event;

  // Safely destructure location with defaults
  const {
    venue = '',
    address = '',
    city = '',
    state = '',
    country = '',
    zipCode = ''
  } = location;

  // Format date safely
  let formattedDateTime = 'TBA';
  if (date) {
    try {
      formattedDateTime = format(new Date(date), 'EEE, MMM d, yyyy • h:mm a');
    } catch (e) {
      console.warn('Invalid date format:', date);
    }
  }

  // Get lowest ticket price
  const validPrices = ticketTypes
    .filter(t => typeof t.price === 'number' && !isNaN(t.price));
  const lowestPrice = validPrices.length > 0
    ? Math.min(...validPrices.map(t => t.price))
    : 0;

  // Create display address parts
  const displayAddressParts = [
    address,
    city,
    state,
    country
  ].filter(part => part && part.trim() !== '');

  return (
    <Card
      elevation={1}
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: theme.shadows[4]
        }
      }}
    >
      <CardActionArea
        component={RouterLink}
        to={`/events/${_id}`}
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch'
        }}
      >
        <Box sx={{ position: 'relative' }}>
          <CardMedia
            component="img"
            height={compact ? 140 : 180}
            image={image}
            alt={title}
            sx={{ objectFit: 'cover' }}
          />
          {category && (
            <Chip
              label={category}
              size="small"
              sx={{
                position: 'absolute',
                top: 8,
                right: 8,
                bgcolor: 'primary.main',
                color: 'white',
                textTransform: 'capitalize'
              }}
            />
          )}
        </Box>

        <CardContent sx={{ flexGrow: 1 }}>
          <Typography
            gutterBottom
            variant={compact ? 'subtitle1' : 'h6'}
            component="div"
            noWrap
            sx={{ fontWeight: 'bold' }}
          >
            {title}
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <AccessTimeIcon fontSize="small" color="action" sx={{ mr: 1 }} />
            <Typography variant="body2" color="text.secondary">
              {formattedDateTime}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <LocationOnIcon fontSize="small" color="action" sx={{ mr: 1 }} />
            <Box>
              {venue && (
                <Typography variant="body2" fontWeight="bold">
                  {venue}
                </Typography>
              )}
              <Typography variant="body2" color="text.secondary">
                {displayAddressParts.join(', ')}
              </Typography>
            </Box>
          </Box>

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mt: 2,
              pt: 2,
              borderTop: '1px solid',
              borderColor: 'divider'
            }}
          >
            <Typography variant="body2" fontWeight="bold" color="primary">
              From ₹{lowestPrice.toFixed(2)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              View Details
            </Typography>
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
};

export default EventCard;