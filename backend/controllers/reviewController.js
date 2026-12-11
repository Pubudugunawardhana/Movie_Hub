const Review = require('../models/Review');
const Movie = require('../models/Movie');

exports.addReview = async (req, res) => {
  const movieId = String(req.body.movie_id || '');
  const rating = Number(req.body.rating);
  const comment = String(req.body.comment || '').trim();

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: 'Rating must be between 1 and 5' });
  }
  if (!comment) return res.status(400).json({ message: 'Please write a comment' });

  const movieExists = await Movie.exists({ movie_id: Number(movieId) });
  if (!movieExists) return res.status(404).json({ message: 'Movie not found' });

  const existing = await Review.findOne({ user: req.user._id, movie_id: movieId });
  if (existing) return res.status(409).json({ message: 'You have already reviewed this movie' });

  const review = await Review.create({ user: req.user._id, movie_id: movieId, rating, comment });
  await review.populate('user', 'name');
  res.status(201).json(review);
};

exports.getReviewsByMovie = async (req, res) => {
  const reviews = await Review.find({ movie_id: String(req.params.movie_id) })
    .populate('user', 'name')
    .sort({ createdAt: -1 });
  res.json(reviews);
};

exports.deleteReview = async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) return res.status(404).json({ message: 'Review not found' });

  const isOwner = review.user.toString() === req.user._id.toString();
  if (!isOwner && !req.user.isAdmin) {
    return res.status(403).json({ message: 'Not authorized to delete this review' });
  }

  await review.deleteOne();
  res.json({ message: 'Review removed' });
};
