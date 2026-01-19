const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  category: String,
  image: String,
  date: Date,
  location: {
    venue: String,
    address: String,
    city: String,
    state: String,
    country: String,
    zipCode: String
  },
  ticketTypes: [
    {
      type: { type: String },
      price: Number,
      quantity: Number,
      quantitySold: { type: Number, default: 0 }
    }
  ],
  seats: [ 
    {
      label: String,
      isBooked: { type: Boolean, default: false }
    }
  ],
  tags: [String],
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Event', eventSchema);
