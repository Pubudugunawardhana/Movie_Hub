const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  category_id: { type: Number, required: true, unique: true },
  name: { type: String, required: true, trim: true, maxlength: 40 }
}, { timestamps: true });

module.exports = mongoose.model('Category', categorySchema);
