const multer = require('multer');

// Images are stored in MongoDB as base64 data URLs, so keep them small.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) return cb(null, true);
    const err = new Error('Only image files are allowed');
    err.statusCode = 400;
    cb(err);
  },
});

const toDataUrl = (file) => `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;

module.exports = { upload, toDataUrl };
