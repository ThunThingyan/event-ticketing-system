import React, { useState } from 'react';
import {
  Paper, InputBase, IconButton, Divider, Button, Box
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

const SearchBar = ({ onSearch, initialValues = {} }) => {
  const [searchQuery, setSearchQuery] = useState(initialValues.query || '');
  const [location, setLocation] = useState(initialValues.location || '');

  const [date, setDate] = useState(() => {
    const inputDate = initialValues.date;
    if (inputDate instanceof Date) return inputDate;
    if (!inputDate) return null;
    const parsed = new Date(inputDate);
    return !isNaN(parsed.getTime()) ? parsed : null;
  });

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
          mb: 4,
          gap: 2
        }}
      >
        <InputBase
          sx={{ flex: 1, minWidth: 200 }}
          placeholder="Search events..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          startAdornment={
            <IconButton sx={{ p: '10px' }} aria-label="search">
              <SearchIcon />
            </IconButton>
          }
        />

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 2,
            width: '100%',
            justifyContent: 'space-between'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <LocationOnIcon color="action" />
            <InputBase
              sx={{ minWidth: 150 }}
              placeholder="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </Box>

          <DatePicker
            label="Select Date"
            value={date instanceof Date && !isNaN(date.getTime()) ? date : null}
            onChange={(newDate) => setDate(newDate)}
            slotProps={{
              textField: {
                size: 'small',
                sx: { width: 160 }
              }
            }}
          />

          <Button type="submit" variant="contained" sx={{ height: 40 }}>
            Search
          </Button>
        </Box>
      </Paper>
    </LocalizationProvider>
  );
};

export default SearchBar;
