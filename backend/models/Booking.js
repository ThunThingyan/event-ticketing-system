// const mongoose = require('mongoose');

// const bookingSchema = new mongoose.Schema({
//   event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
//   user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
//   ticketType: { type: String, required: true },
//   quantity: { type: Number, required: true },
//   totalAmount: { type: Number },
//   paymentId: { type: String },
//   status: { type: String, enum: ['pending', 'confirmed', 'cancelled'], default: 'pending' },
//   tickets: [
//     {
//       ticketId: String,
//       isUsed: Boolean
//     }
//   ],
//   attendees: [
//     {
//       name: String,
//       email: String
//     }
//   ]
// }, { timestamps: true });

// module.exports = mongoose.model('Booking', bookingSchema);

// models/Booking.js
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  ticketType: { type: String, required: true },
  quantity: { type: Number, required: true },
  totalAmount: { type: Number, required: true },
  paymentId: String,
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled'], default: 'pending' },
  bookingReference: String,
  tickets: [
    {
      ticketId: String,
      isUsed: { type: Boolean, default: false }
    }
  ],
  attendees: [
    {
      name: String,
      email: String,
      ticketType: String
    }
  ],
  selectedSeats: [String]
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);


// controllers/bookingController.js (updated createBooking method only)
const Booking = require('../models/Booking');
const Event = require('../models/Event');
const { v4: uuidv4 } = require('uuid');

exports.createBooking = async (req, res) => {
  try {
    const { eventId, ticketType, quantity, paymentId, attendees, selectedSeats } = req.body;

    if (!eventId || !ticketType || !quantity || !attendees || !selectedSeats) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    if (selectedSeats.length !== quantity) {
      return res.status(400).json({
        message: `Number of selected seats (${selectedSeats.length}) must match quantity (${quantity})`
      });
    }

    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const selectedTicketType = event.ticketTypes.find(ticket => ticket.type === ticketType);
    if (!selectedTicketType) {
      return res.status(400).json({ message: 'Invalid ticket type' });
    }

    const availableTickets = selectedTicketType.quantity - selectedTicketType.quantitySold;
    if (availableTickets < quantity) {
      return res.status(400).json({
        message: `Only ${availableTickets} tickets available for ${ticketType}`
      });
    }

    if (attendees.length !== quantity) {
      return res.status(400).json({
        message: `Number of attendees (${attendees.length}) must match ticket quantity (${quantity})`
      });
    }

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

    // Mark selected seats as booked in Event
    await Event.updateOne(
      { _id: eventId },
      {
        $set: {
          "seats.$[elem].isBooked": true
        },
        $inc: {
          'ticketTypes.$[t].quantitySold': quantity
        }
      },
      {
        arrayFilters: [
          { 'elem.label': { $in: selectedSeats } },
          { 't.type': ticketType }
        ],
        multi: true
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
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to create booking'
    });
  }
};
