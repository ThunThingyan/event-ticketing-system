import React, { useState } from 'react';
import { Paper, InputBase, IconButton, Divider, Button, Box } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

const SearchBar = ({ onSearch, initialValues = {} }) => {
  const [searchQuery, setSearchQuery] = useState(initialValues.query || '');
  const [location, setLocation] = useState(initialValues.location || '');
  const [date, setDate] = useState(initialValues.date || null);

  const handleSearch = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch({
        query: searchQuery,
        location,
        date
      });
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Paper
        component="form"
        onSubmit={handleSearch}
        elevation={2}
        sx={{ 
          p: '2px 4px', 
          display: 'flex', 
          alignItems: 'center', 
          flexDirection: { xs: 'column', md: 'row' }, 
          mb: 4 
        }}
      >
        <IconButton sx={{ p: '10px' }} aria-label="search">
          <SearchIcon />
        </IconButton>
        <InputBase
          sx={{ ml: 1, flex: 1 }}
          placeholder="Search events..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          fullWidth
        />
        
        <Box sx={{ 
          display: { xs: 'flex', md: 'flex' }, 
          width: { xs: '100%', md: 'auto' }, 
          borderTop: { xs: '1px solid rgba(0, 0, 0, 0.12)', md: 'none' }, 
          pt: { xs: 1, md: 0 }
        }}>
          <Divider sx={{ height: 28, m: 0.5, display: { xs: 'none', md: 'block' } }} orientation="vertical" />
          
          <IconButton color="primary" sx={{ p: '10px' }} aria-label="location">
            <LocationOnIcon />
          </IconButton>
          <InputBase
            sx={{ ml: 1, flex: 1 }}
            placeholder="Location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
          
          <Divider sx={{ height: 28, m: 0.5 }} orientation="vertical" />
          
          <DatePicker
            sx={{ maxWidth: 180 }}
            label="Select Date"
            value={date}
            onChange={(newDate) => setDate(newDate)}
            slotProps={{ 
              textField: { 
                size: 'small', 
                sx: { m: 1 }, 
                InputProps: { sx: { height: '40px' } } 
              } 
            }}
          />
          
          <Button type="submit" sx={{ m: 1 }} variant="contained">
            Search
          </Button>
        </Box>
      </Paper>
    </LocalizationProvider>
  );
};

export default SearchBar;