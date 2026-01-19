const Booking = require('../models/Booking');
const Event = require('../models/Event');
const { v4: uuidv4 } = require('uuid');

// Create Booking
const createBooking = async (req, res) => {
  try {
    const { eventId, ticketType, quantity, paymentId, attendees, selectedSeats } = req.body;

    // Validate required fields
    if (!eventId || !ticketType || !quantity || !attendees || !selectedSeats) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Validate quantities match
    if (attendees.length !== quantity || selectedSeats.length !== quantity) {
      return res.status(400).json({
        message: `Number of attendees (${attendees.length}) and selected seats (${selectedSeats.length}) must match ticket quantity (${quantity})`
      });
    }

    // Find event and validate
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const selectedTicketType = event.ticketTypes.find(ticket => ticket.type === ticketType);
    if (!selectedTicketType) {
      return res.status(400).json({ message: 'Invalid ticket type' });
    }

    // Check ticket availability
    const availableTickets = selectedTicketType.quantity - selectedTicketType.quantitySold;
    if (availableTickets < quantity) {
      return res.status(400).json({
        message: `Only ${availableTickets} tickets available for ${ticketType}`
      });
    }

    // Check seat availability
    const alreadyBooked = event.seats.filter(seat =>
      selectedSeats.includes(seat.label) && seat.isBooked
    );
    if (alreadyBooked.length > 0) {
      return res.status(400).json({
        message: `Seats already booked: ${alreadyBooked.map(s => s.label).join(', ')}`
      });
    }

    // Mark seats as booked
    event.seats = event.seats.map(seat =>
      selectedSeats.includes(seat.label)
        ? { ...seat.toObject(), isBooked: true }
        : seat
    );

    event.markModified('seats');
    await event.save();

    // Calculate amounts
    const subtotal = selectedTicketType.price * quantity;
    const tax = subtotal * 0.07;
    const totalAmount = subtotal + tax;

    // Generate tickets
    const tickets = Array.from({ length: quantity }, () => ({
      ticketId: uuidv4(),
      isUsed: false
    }));

    const bookingReference = `BK-${Date.now().toString(36).toUpperCase()}`;

    // Create booking
    const booking = new Booking({
      user: req.user.id,
      event: eventId,
      ticketType,
      quantity,
      subtotal,
      tax,
      totalAmount,
      paymentId: paymentId || null,
      status: paymentId ? 'confirmed' : 'pending',
      bookingReference,
      tickets,
      attendees: attendees.map(attendee => ({
        ...attendee,
        ticketType
      })),
      selectedSeats
    });

    const savedBooking = await booking.save();

    // Update ticket quantity sold
    await Event.findByIdAndUpdate(
      eventId,
      { $inc: { 'ticketTypes.$[elem].quantitySold': quantity } },
      { arrayFilters: [{ 'elem.type': ticketType }] }
    );

    // Populate event details
    const populatedBooking = await Booking.findById(savedBooking._id)
      .populate('event', 'title date time venue location image');

    res.status(201).json({
      success: true,
      booking: populatedBooking,
      message: 'Booking created successfully'
    });

  } catch (err) {
    console.error('Booking error:', err);
    res.status(500).json({ 
      success: false, 
      message: err.message || 'Failed to create booking' 
    });
  }
};

// Get user bookings
const getUserBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id })
      .populate('event', 'title date location image venue')
      .sort({ createdAt: -1 });

    res.status(200).json(bookings);
  } catch (err) {
    console.error('Error fetching user bookings:', err);
    res.status(500).json({ 
      message: 'Failed to fetch bookings',
      error: err.message 
    });
  }
};

// Process payment for booking
const processPayment = async (req, res) => {
  try {
    const { paymentMethodId, amount } = req.body;
    const bookingId = req.params.id;

    // 1. Verify booking exists
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // 2. Verify user owns the booking
    if (booking.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    // 3. Process payment (simulated - replace with real payment processor)
    booking.status = 'confirmed';
    booking.paymentId = 'pay_' + Date.now();
    await booking.save();

    // 4. Return populated booking data
    const populatedBooking = await Booking.findById(bookingId)
      .populate('event', 'title date location image venue');

    res.status(200).json({
      success: true,
      message: 'Payment processed successfully',
      booking: populatedBooking
    });
  } catch (err) {
    console.error('Payment processing error:', err);
    res.status(500).json({
      success: false,
      message: err.message || 'Payment processing failed'
    });
  }
};

// Get booking by ID
const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('event', 'title date location image venue')
      .populate('user', 'name email');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Verify user owns the booking
    if (booking.user._id.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    res.status(200).json(booking);
  } catch (err) {
    console.error('Error fetching booking:', err);
    res.status(500).json({ message: 'Failed to fetch booking' });
  }
};

// Cancel booking
const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Verify user owns the booking
    if (booking.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    // Check if booking can be cancelled
    const event = await Event.findById(booking.event);
    const eventDate = new Date(event.date);
    const now = new Date();
    
    if (eventDate < now) {
      return res.status(400).json({ message: 'Cannot cancel past events' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking already cancelled' });
    }

    // Update booking status
    booking.status = 'cancelled';
    await booking.save();

    // Release seats and reduce quantity sold
    await Event.findByIdAndUpdate(
      booking.event,
      {
        $set: {
          "seats.$[elem].isBooked": false
        },
        $inc: {
          'ticketTypes.$[t].quantitySold': -booking.quantity
        }
      },
      {
        arrayFilters: [
          { 'elem.label': { $in: booking.selectedSeats } },
          { 't.type': booking.ticketType }
        ]
      }
    );

    // Return updated booking
    const updatedBooking = await Booking.findById(req.params.id)
      .populate('event', 'title date location image venue');

    res.status(200).json({ 
      success: true,
      message: 'Booking cancelled successfully',
      booking: updatedBooking
    });
  } catch (err) {
    console.error('Error cancelling booking:', err);
    res.status(500).json({ message: 'Failed to cancel booking' });
  }
};

// Get all bookings for a specific event (organizer view)
const getEventBookings = async (req, res) => {
  try {
    // First verify the requesting user is the event organizer
    const event = await Event.findById(req.params.eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    if (event.organizer.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const bookings = await Booking.find({ event: req.params.eventId })
      .populate('user', 'name email')
      .populate('event', 'title date');

    res.status(200).json(bookings);
  } catch (err) {
    console.error('Error fetching event bookings:', err);
    res.status(500).json({ 
      message: 'Failed to fetch event bookings',
      error: err.message 
    });
  }
};

// Get all bookings (admin view)
const getAllBookings = async (req, res) => {
  try {
    // Verify user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const bookings = await Booking.find()
      .populate('user', 'name email')
      .populate('event', 'title date')
      .sort({ createdAt: -1 });

    res.status(200).json(bookings);
  } catch (err) {
    console.error('Error fetching all bookings:', err);
    res.status(500).json({ 
      message: 'Failed to fetch all bookings',
      error: err.message 
    });
  }
};

module.exports = {
  createBooking,
  getUserBookings,
  processPayment,
  getBookingById,
  cancelBooking,
  getEventBookings,
  getAllBookings
};