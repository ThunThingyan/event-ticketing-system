// const Event = require('../models/Event');

// // @desc    Get all events
// // @route   GET /api/events
// // @access  Public
// exports.getAllEvents = async (req, res) => {
//   try {
//     const events = await Event.find({});
//     res.json(events);
//   } catch (error) {
//     res.status(500).json({ message: 'Failed to fetch events' });
//   }
// };

// // @desc    Get single event by ID
// // @route   GET /api/events/:id
// // @access  Public
// exports.getEventById = async (req, res) => {
//   try {
//     const event = await Event.findById(req.params.id);
//     if (event) {
//       res.json(event);
//     } else {
//       res.status(404).json({ message: 'Event not found' });
//     }
//   } catch (error) {
//     res.status(500).json({ message: 'Failed to fetch event' });
//   }
// };

// // @desc    Create new event
// // @route   POST /api/events
// // @access  Private (Organizer/Admin)
// exports.createEvent = async (req, res) => {
//   try {
//     const {
//       title,
//       description,
//       category,
//       image,
//       date,
//       location,
//       ticketTypes,
//       tags
//     } = req.body;

//     const newEvent = new Event({
//       title,
//       description,
//       category,
//       image,
//       date,
//       location,
//       ticketTypes,
//       tags,
//       organizer: req.user?._id || null // Optional: capture creator if available
//     });

//     const createdEvent = await newEvent.save();
//     res.status(201).json(createdEvent);
//   } catch (error) {
//     console.error('❌ Error creating event:', error);
//     res.status(400).json({ message: 'Failed to create event' });
//   }
// };

// // @desc    Update an event
// // @route   PUT /api/events/:id
// // @access  Private (Organizer/Admin)
// exports.updateEvent = async (req, res) => {
//   try {
//     const event = await Event.findById(req.params.id);

//     if (event) {
//       const {
//         title,
//         description,
//         category,
//         image,
//         date,
//         location,
//         ticketTypes,
//         tags
//       } = req.body;

//       event.title = title || event.title;
//       event.description = description || event.description;
//       event.category = category || event.category;
//       event.image = image || event.image;
//       event.date = date || event.date;
//       event.location = location || event.location;
//       event.ticketTypes = ticketTypes || event.ticketTypes;
//       event.tags = tags || event.tags;

//       const updatedEvent = await event.save();
//       res.json(updatedEvent);
//     } else {
//       res.status(404).json({ message: 'Event not found' });
//     }
//   } catch (error) {
//     res.status(500).json({ message: 'Failed to update event' });
//   }
// };

// // @desc    Delete an event
// // @route   DELETE /api/events/:id
// // @access  Private (Organizer/Admin)
// exports.deleteEvent = async (req, res) => {
//   try {
//     const event = await Event.findById(req.params.id);

//     if (event) {
//       await event.remove();
//       res.json({ message: 'Event removed' });
//     } else {
//       res.status(404).json({ message: 'Event not found' });
//     }
//   } catch (error) {
//     res.status(500).json({ message: 'Failed to delete event' });
//   }
// };
// controllers/eventController.js
const Event = require('../models/Event');

// @desc    Get single event by ID (with seats)
// @route   GET /api/events/:id
// @access  Public
exports.getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('organizer', 'name');

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json(event); // ✅ Includes seats with isBooked: true/false
  } catch (err) {
    console.error('Failed to fetch event:', err);
    res.status(500).json({ message: 'Failed to fetch event' });
  }
};

// controllers/bookingController.js
const Booking = require('../models/Booking');
const Event = require('../models/Event');
const { v4: uuidv4 } = require('uuid');

exports.createBooking = async (req, res) => {
  try {
    const { eventId, ticketType, quantity, paymentId, attendees, selectedSeats } = req.body;

    if (!eventId || !ticketType || !quantity || !attendees || !selectedSeats) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const selectedTicketType = event.ticketTypes.find(ticket => ticket.type === ticketType);
    if (!selectedTicketType) {
      return res.status(400).json({ message: 'Invalid ticket type' });
    }

    const availableTickets = selectedTicketType.quantity - selectedTicketType.quantitySold;
    if (availableTickets < quantity) {
      return res.status(400).json({ message: `Only ${availableTickets} tickets available for ${ticketType}` });
    }

    const alreadyBooked = event.seats.filter(seat => selectedSeats.includes(seat.label) && seat.isBooked);
    if (alreadyBooked.length > 0) {
      return res.status(400).json({ message: `Seats already booked: ${alreadyBooked.map(s => s.label).join(', ')}` });
    }

    // Mark selected seats as booked
    event.seats = event.seats.map(seat =>
      selectedSeats.includes(seat.label) ? { ...seat.toObject(), isBooked: true } : seat
    );
    await event.save();

    const subtotal = selectedTicketType.price * quantity;
    const totalAmount = subtotal * 1.07;

    const tickets = Array.from({ length: quantity }, () => ({
      ticketId: uuidv4(),
      isUsed: false
    }));

    const bookingReference = `BK-${Date.now().toString(36).toUpperCase()}`;

    const booking = new Booking({
      user: req.user.id,
      event: eventId,
      ticketType,
      quantity,
      totalAmount,
      paymentId: paymentId || null,
      status: paymentId ? 'confirmed' : 'pending',
      bookingReference,
      tickets,
      attendees,
      selectedSeats
    });

    const savedBooking = await booking.save();

    await Event.findByIdAndUpdate(
      eventId,
      {
        $inc: {
          'ticketTypes.$[elem].quantitySold': quantity
        }
      },
      {
        arrayFilters: [{ 'elem.type': ticketType }]
      }
    );

    const populatedBooking = await Booking.findById(savedBooking._id)
      .populate('event', 'title date time venue location image');

    res.status(201).json({
      success: true,
      booking: populatedBooking,
      message: 'Booking created successfully'
    });
  } catch (err) {
    console.error('Booking error:', err);
    res.status(500).json({ success: false, message: err.message || 'Failed to create booking' });
  }
};
