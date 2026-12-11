const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true, min: 0 },
  plan: { type: String, required: true },
  // Stripe PaymentIntent id - unique so a payment can never be counted twice
  paymentIntentId: { type: String, unique: true, sparse: true },
}, { timestamps: true });

module.exports = mongoose.model('Transaction', transactionSchema);
