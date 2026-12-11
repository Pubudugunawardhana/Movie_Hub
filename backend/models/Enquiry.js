const mongoose = require('mongoose');

const enquirySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, trim: true, match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'] },
  message: { type: String, required: true, trim: true, maxlength: 2000 },
  status: { type: String, enum: ['pending', 'resolved'], default: 'pending' }
}, { timestamps: true });

module.exports = mongoose.model('Enquiry', enquirySchema);
