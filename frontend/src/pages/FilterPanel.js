import React, { useState } from 'react';
import { 
  Paper, Box, Typography, Accordion, AccordionSummary, AccordionDetails,
  Slider, FormGroup, FormControlLabel, Checkbox, Button, Chip, TextField, InputAdornment,
  IconButton, useMediaQuery, useTheme
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import FilterListIcon from '@mui/icons-material/FilterList';
import CloseIcon from '@mui/icons-material/Close';

const FilterPanel = ({ onApplyFilters, categories = [], initialFilters = {} }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  
  const [filters, setFilters] = useState({
    categories: initialFilters.categories || [],
    dateFrom: initialFilters.dateFrom || null,
    dateTo: initialFilters.dateTo || null,
    priceRange: initialFilters.priceRange || [0, 500],
    freeOnly: initialFilters.freeOnly || false,
    location: initialFilters.location || ''
  });
  
  const [tempFilters, setTempFilters] = useState({ ...filters });
  const [expanded, setExpanded] = useState({
    category: true,
    date: true,
    price: true,
    location: true
  });

  const handlePriceChange = (event, newValue) => {
    setTempFilters({
      ...tempFilters,
      priceRange: newValue
    });
  };

  const handleCategoryChange = (category) => {
    setTempFilters(prev => {
      const isSelected = prev.categories.includes(category);
      return {
        ...prev,
        categories: isSelected 
          ? prev.categories.filter(c => c !== category)
          : [...prev.categories, category]
      };
    });
  };

  const handleFreeOnlyChange = (event) => {
    setTempFilters({
      ...tempFilters,
      freeOnly: event.target.checked,
      priceRange: event.target.checked ? [0, 0] : filters.priceRange
    });
  };

  const handleDateChange = (field, date) => {
    setTempFilters({
      ...tempFilters,
      [field]: date
    });
  };

  const handleLocationChange = (event) => {
    setTempFilters({
      ...tempFilters,
      location: event.target.value
    });
  };

  const handleAccordionChange = (panel) => (event, isExpanded) => {
    setExpanded({ ...expanded, [panel]: isExpanded });
  };

  const handleApplyFilters = () => {
    setFilters(tempFilters);
    onApplyFilters(tempFilters);
    if (isMobile) {
      setMobileOpen(false);
    }
  };

  const handleResetFilters = () => {
    const resetFilters = {
      categories: [],
      dateFrom: null,
      dateTo: null,
      priceRange: [0, 500],
      freeOnly: false,
      location: ''
    };
    setTempFilters(resetFilters);
    setFilters(resetFilters);
    onApplyFilters(resetFilters);
  };

  const countActiveFilters = () => {
    let count = 0;
    if (filters.categories.length > 0) count++;
    if (filters.dateFrom || filters.dateTo) count++;
    if (filters.priceRange[0] > 0 || filters.priceRange[1] < 500) count++;
    if (filters.freeOnly) count++;
    if (filters.location) count++;
    return count;
  };

  const filterContent = (
    <Box>
      <Accordion 
        expanded={expanded.category} 
        onChange={handleAccordionChange('category')}
        disableGutters
        elevation={0}
      >
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="subtitle1">Categories</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <FormGroup>
            {categories.map((category) => (
              <FormControlLabel
                key={category}
                control={
                  <Checkbox
                    checked={tempFilters.categories.includes(category)}
                    onChange={() => handleCategoryChange(category)}
                  />
                }
                label={category}
              />
            ))}
          </FormGroup>
        </AccordionDetails>
      </Accordion>

      <Accordion 
        expanded={expanded.date} 
        onChange={handleAccordionChange('date')}
        disableGutters
        elevation={0}
      >
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="subtitle1">Date</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Box sx={{ mb: 2 }}>
              <DatePicker
                label="From"
                value={tempFilters.dateFrom}
                onChange={(date) => handleDateChange('dateFrom', date)}
                slotProps={{ textField: { fullWidth: true, size: 'small', margin: 'normal' } }}
              />
            </Box>
            <Box>
              <DatePicker
                label="To"
                value={tempFilters.dateTo}
                onChange={(date) => handleDateChange('dateTo', date)}
                slotProps={{ textField: { fullWidth: true, size: 'small', margin: 'normal' } }}
              />
            </Box>
          </LocalizationProvider>
        </AccordionDetails>
      </Accordion>

      <Accordion 
        expanded={expanded.price} 
        onChange={handleAccordionChange('price')}
        disableGutters
        elevation={0}
      >
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="subtitle1">Price</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Box sx={{ px: 1 }}>
            <Slider
              value={tempFilters.priceRange}
              onChange={handlePriceChange}
              valueLabelDisplay="auto"
              min={0}
              max={500}
              step={10}
              disabled={tempFilters.freeOnly}
            />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="body2">${tempFilters.priceRange[0]}</Typography>
              <Typography variant="body2">${tempFilters.priceRange[1]}</Typography>
            </Box>
            <FormControlLabel
              control={
                <Checkbox
                  checked={tempFilters.freeOnly}
                  onChange={handleFreeOnlyChange}
                />
              }
              label="Free Events Only"
            />
          </Box>
        </AccordionDetails>
      </Accordion>

      <Accordion 
        expanded={expanded.location} 
        onChange={handleAccordionChange('location')}
        disableGutters
        elevation={0}
      >
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="subtitle1">Location</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <TextField
            fullWidth
            size="small"
            placeholder="City or Venue"
            value={tempFilters.location}
            onChange={handleLocationChange}
          />
        </AccordionDetails>
      </Accordion>

      <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between' }}>
        <Button onClick={handleResetFilters} color="inherit">
          Reset All
        </Button>
        <Button 
          variant="contained" 
          onClick={handleApplyFilters}
        >
          Apply Filters
        </Button>
      </Box>
    </Box>
  );

  return (
    <>
      {isMobile ? (
        <>
          <Button
            startIcon={<FilterListIcon />}
            variant="outlined"
            onClick={() => setMobileOpen(true)}
            sx={{ mb: 2 }}
          >
            Filters
            {countActiveFilters() > 0 && (
              <Chip 
                label={countActiveFilters()} 
                color="primary" 
                size="small" 
                sx={{ ml: 1 }}
              />
            )}
          </Button>
          
          {mobileOpen && (
            <Box
              sx={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                bgcolor: 'background.paper',
                zIndex: 1300,
                p: 2,
                overflowY: 'auto'
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, pb: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography variant="h6">Filters</Typography>
                <IconButton onClick={() => setMobileOpen(false)}>
                  <CloseIcon />
                </IconButton>
              </Box>
              {filterContent}
            </Box>
          )}
        </>
      ) : (
        <Paper elevation={0} variant="outlined" sx={{ p: 2, mb: 2 }}>
          <Typography variant="h6" gutterBottom>Filters</Typography>
          {filterContent}
        </Paper>
      )}
    </>
  );
};

export default FilterPanel;