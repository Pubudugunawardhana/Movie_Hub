const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  // Public numeric movie_id (as used in frontend URLs), stored as a string
  movie_id: { type: String, required: true, index: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true, trim: true, maxlength: 1000 }
}, { timestamps: true });

// One review per user per movie
reviewSchema.index({ user: 1, movie_id: 1 }, { unique: true });

module.exports = mongoose.model('Review', reviewSchema);
