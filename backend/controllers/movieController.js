const Movie = require('../models/Movie');
const Review = require('../models/Review');
const { toDataUrl } = require('../middleware/upload');
const { escapeRegex } = require('../utils/helpers');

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

const populate = (query) => query.populate('category').populate('actors');

exports.getAllMovies = async (req, res) => {
  const movies = await populate(Movie.find().sort({ createdAt: -1 }));
  res.json(movies);
};

exports.getMovieById = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) return res.status(400).json({ message: 'Invalid movie id' });

  const movie = await populate(Movie.findOne({ movie_id: id }));
  if (!movie) return res.status(404).json({ message: 'Movie not found' });
  res.json(movie);
};

exports.getMoviesByCategory = async (req, res) => {
  const movies = await Movie.find({ category: req.params.categoryId }).populate('category');
  res.json(movies);
};

exports.searchMovies = async (req, res) => {
  const { query, language, category, type } = req.query;
  const filter = {};
  if (query) filter.title = { $regex: escapeRegex(String(query).slice(0, 100)), $options: 'i' };
  if (language) filter.language = String(language);
  if (category) filter.category = String(category);
  if (type) filter.type = String(type);

  const movies = await Movie.find(filter).populate('category').sort({ ibm_rating: -1 });
  res.json(movies);
};

exports.createMovie = async (req, res) => {
  const data = buildMovieData(req.body, req.file);
  if (!data.category) delete data.category;

  // Next sequential public id
  const last = await Movie.findOne().sort({ movie_id: -1 }).select('movie_id');
  data.movie_id = (last?.movie_id || 0) + 1;

  const movie = await Movie.create(data);
  res.status(201).json(movie);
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
  res.json(movie);
};

exports.deleteMovie = async (req, res) => {
  const movie = await Movie.findOneAndDelete({ movie_id: Number(req.params.id) });
  if (!movie) return res.status(404).json({ message: 'Movie not found' });
  await Review.deleteMany({ movie_id: String(movie.movie_id) });
  res.json({ message: 'Movie deleted' });
};
