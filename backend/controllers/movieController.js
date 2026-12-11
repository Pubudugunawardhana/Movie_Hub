const mongoose = require('mongoose');
const Movie = require('../models/Movie');
const Actor = require('../models/Actor');
const Review = require('../models/Review');
const { toDataUrl } = require('../middleware/upload');
const { escapeRegex } = require('../utils/helpers');
const { movieWithMedia, sendImage, stripImage } = require('../utils/media');

const EDITABLE_FIELDS = [
  'title', 'summary', 'director', 'language', 'type', 'trailer_url',
  'release_date', 'runtime_minutes', 'ibm_rating', 'is_sample', 'category',
];

// Build a clean update object from a multipart/JSON body
const buildMovieData = (body, file) => {
  const data = {};
  EDITABLE_FIELDS.forEach((field) => {
    if (body[field] !== undefined) data[field] = body[field];
  });

  ['ibm_rating', 'runtime_minutes'].forEach((field) => {
    if (data[field] === '' || data[field] === 'NaN') delete data[field];
  });
  if (data.release_date === '') delete data.release_date;
  if (data.is_sample !== undefined) data.is_sample = data.is_sample === true || data.is_sample === 'true';

  // Multer gives a string for one value and an array for many
  if (body.actors !== undefined) {
    data.actors = [].concat(body.actors).filter(Boolean);
  }
  if (file) data.poster_url = toDataUrl(file);
  return data;
};

// Light-weight list query: posters stay in the DB, served by /:id/poster
const listMovies = async (match, sort) => {
  const movies = await Movie.aggregate([
    { $match: match },
    { $sort: sort },
    { $set: { poster_url: stripImage('poster_url') } },
  ]);
  return Movie.populate(movies, { path: 'category' });
};

const toObjectId = (value) =>
  mongoose.isValidObjectId(value) ? new mongoose.Types.ObjectId(String(value)) : null;

// List views don't need cast details, so actors stay as ids here
exports.getAllMovies = async (req, res) => {
  const movies = await listMovies({}, { createdAt: -1 });
  res.json(movies.map((m) => movieWithMedia(req, m)));
};

exports.getMovieById = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) return res.status(400).json({ message: 'Invalid movie id' });

  const [movie] = await listMovies({ movie_id: id }, { _id: 1 });
  if (!movie) return res.status(404).json({ message: 'Movie not found' });

  // Cast without photo bytes, kept in the movie's order
  const ids = (movie.actors || []).filter((a) => mongoose.isValidObjectId(a));
  const actors = await Actor.aggregate([
    { $match: { _id: { $in: ids } } },
    { $set: { photo_url: stripImage('photo_url') } },
  ]);
  const byId = new Map(actors.map((a) => [String(a._id), a]));
  movie.actors = ids.map((a) => byId.get(String(a))).filter(Boolean);

  res.json(movieWithMedia(req, movie));
};

exports.getMoviePoster = async (req, res) => {
  const movie = await Movie.findOne({ movie_id: Number(req.params.id) }).select('poster_url').lean();
  sendImage(res, movie?.poster_url);
};

exports.getMoviesByCategory = async (req, res) => {
  const categoryId = toObjectId(req.params.categoryId);
  if (!categoryId) return res.status(400).json({ message: 'Invalid category id' });
  const movies = await listMovies({ category: categoryId }, { createdAt: -1 });
  res.json(movies.map((m) => movieWithMedia(req, m)));
};

exports.searchMovies = async (req, res) => {
  const { query, language, category, type } = req.query;
  const filter = {};
  if (query) filter.title = { $regex: escapeRegex(String(query).slice(0, 100)), $options: 'i' };
  if (language) filter.language = String(language);
  if (type) filter.type = String(type);
  if (category) {
    filter.category = toObjectId(category);
    if (!filter.category) return res.status(400).json({ message: 'Invalid category id' });
  }

  const movies = await listMovies(filter, { ibm_rating: -1, _id: 1 });
  res.json(movies.map((m) => movieWithMedia(req, m)));
};

exports.createMovie = async (req, res) => {
  const data = buildMovieData(req.body, req.file);
  if (!data.category) delete data.category;

  // Next sequential public id
  const last = await Movie.findOne().sort({ movie_id: -1 }).select('movie_id');
  data.movie_id = (last?.movie_id || 0) + 1;

  const movie = await Movie.create(data);
  res.status(201).json(movieWithMedia(req, movie));
};

exports.updateMovie = async (req, res) => {
  const data = buildMovieData(req.body, req.file);
  const update = { $set: data };
  if (data.category === '') {
    delete data.category;
    update.$unset = { category: '' };
  }

  const movie = await Movie.findOneAndUpdate({ movie_id: Number(req.params.id) }, update, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!movie) return res.status(404).json({ message: 'Movie not found' });
  res.json(movieWithMedia(req, movie));
};

exports.deleteMovie = async (req, res) => {
  const movie = await Movie.findOneAndDelete({ movie_id: Number(req.params.id) });
  if (!movie) return res.status(404).json({ message: 'Movie not found' });
  await Review.deleteMany({ movie_id: String(movie.movie_id) });
  res.json({ message: 'Movie deleted' });
};
