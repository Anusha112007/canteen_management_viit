const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true },
  image_url: { type: String },
  preparation_time: { type: Number }
});

const orderSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [orderItemSchema],
  total_amount: { type: Number, required: true },
  payment_method: { type: String, enum: ['upi', 'cash'], required: true },
  order_status: { type: String, enum: ['placed', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'], default: 'placed' },
  cancelled_by: { type: String, enum: ['admin', 'user'] },
  created_at: { type: Number, default: () => Date.now() },
  total_prep_time: { type: Number, required: true }
});

module.exports = mongoose.model('Order', orderSchema);
