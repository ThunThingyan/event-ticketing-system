const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');

// Verify controller methods exist before using them
if (!bookingController.createBooking) throw new Error('createBooking controller missing');
if (!bookingController.getUserBookings) throw new Error('getUserBookings controller missing');
if (!bookingController.processPayment) throw new Error('processPayment controller missing');
if (!bookingController.getBookingById) throw new Error('getBookingById controller missing');
if (!bookingController.cancelBooking) throw new Error('cancelBooking controller missing');
if (!bookingController.getEventBookings) throw new Error('getEventBookings controller missing');
if (!bookingController.getAllBookings) throw new Error('getAllBookings controller missing');

// Routes
router.post('/', protect, bookingController.createBooking);
router.get('/my-bookings', protect, bookingController.getUserBookings);
router.post('/:id/payment', protect, bookingController.processPayment);
router.get('/:id', protect, bookingController.getBookingById);
router.put('/:id/cancel', protect, bookingController.cancelBooking);
router.get('/event/:eventId/bookings', protect, bookingController.getEventBookings);
router.get('/', protect, bookingController.getAllBookings);

module.exports = router;