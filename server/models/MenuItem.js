const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, enum: ['breakfast', 'lunch', 'snacks', 'beverages'], required: true },
  day: { type: String, enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'], required: true },
  image_url: { type: String, required: true },
  is_available: { type: Boolean, default: true },
  is_veg: { type: Boolean, default: true },
  preparation_time: { type: Number, default: 10 },
  rating: { type: Number, default: 0 },
  rating_count: { type: Number, default: 0 }
});

module.exports = mongoose.model('MenuItem', menuItemSchema);
