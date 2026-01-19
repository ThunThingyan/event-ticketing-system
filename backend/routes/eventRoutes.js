const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const { protect } = require('../middleware/authMiddleware');

// ✅ Create Event (Protected)
router.post('/', protect, async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      image,
      date,
      location,
      ticketTypes,
      tags
    } = req.body;

    if (!title || !date || !location) {
      return res.status(400).json({ message: 'Title, Date, and Location are required' });
    }

    const event = new Event({
      title,
      description,
      category,
      image,
      date,
      location,
      ticketTypes,
      tags,
      organizer: req.user._id
    });

    await event.save();
    res.status(201).json(event);
  } catch (err) {
    console.error('❌ Error creating event:', err.message);
    res.status(500).json({ message: 'Server error while creating event' });
  }
});

// ✅ Get Single Event by ID
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('organizer', 'name email');
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: 'Error loading event' });
  }
});

// ✅ Get All Events ← THIS WAS MISSING
router.get('/', async (req, res) => {
  try {
    const events = await Event.find({}).sort({ date: 1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching events' });
  }
});

module.exports = router;
