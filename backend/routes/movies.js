const express = require('express');
const movieController = require('../controllers/movieController');
const { protect, admin } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

const router = express.Router();

// Static routes before /:id
router.get('/search', movieController.searchMovies);
router.get('/category/:categoryId', movieController.getMoviesByCategory);
router.get('/', movieController.getAllMovies);
router.get('/:id/poster', movieController.getMoviePoster);
router.get('/:id', movieController.getMovieById);

// Admin
router.post('/', protect, admin, upload.single('poster'), movieController.createMovie);
router.put('/:id', protect, admin, upload.single('poster'), movieController.updateMovie);
router.delete('/:id', protect, admin, movieController.deleteMovie);

module.exports = router;
