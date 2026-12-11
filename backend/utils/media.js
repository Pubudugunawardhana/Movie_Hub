// Images are stored in MongoDB as base64 data URLs. Sending them inside JSON
// made list responses several MB, so API responses replace them with small,
// cacheable image URLs that are served by dedicated endpoints instead.

const DATA_URL = /^data:([\w/+.-]+);base64,/;

const isDataUrl = (value) => typeof value === 'string' && value.startsWith('data:');
const baseUrl = (req) => `${req.protocol}://${req.get('host')}`;
const versionOf = (doc) => (doc.updatedAt ? new Date(doc.updatedAt).getTime() : 0);
const plain = (doc) => (doc && typeof doc.toObject === 'function' ? doc.toObject() : { ...doc });

const actorWithMedia = (req, actor) => {
  const a = plain(actor);
  if (isDataUrl(a.photo_url)) a.photo_url = `${baseUrl(req)}/api/actors/${a._id}/photo?v=${versionOf(a)}`;
  return a;
};

const movieWithMedia = (req, movie) => {
  const m = plain(movie);
  if (isDataUrl(m.poster_url)) m.poster_url = `${baseUrl(req)}/api/movies/${m.movie_id}/poster?v=${versionOf(m)}`;
  if (Array.isArray(m.actors)) {
    // Populated actors are objects with a name; unpopulated ones are plain ids
    m.actors = m.actors.map((a) => (a && typeof a === 'object' && 'name' in a ? actorWithMedia(req, a) : a));
  }
  return m;
};

// Sends a stored image (data URL or external URL) as a long-cached response
const sendImage = (res, value) => {
  if (!value) return res.status(404).json({ message: 'Image not found' });
  if (!isDataUrl(value)) return res.redirect(302, value);

  const match = value.match(DATA_URL);
  if (!match) return res.status(404).json({ message: 'Image not found' });

  res.set('Cache-Control', 'public, max-age=31536000, immutable');
  res.type(match[1]).send(Buffer.from(value.slice(match[0].length), 'base64'));
};

// Aggregation expression: swaps a stored data URL for the short "data:" marker,
// so list queries never pull the image bytes out of MongoDB
const stripImage = (field) => ({
  $cond: [
    { $eq: [{ $substrCP: [{ $ifNull: [`$${field}`, ''] }, 0, 5] }, 'data:'] },
    'data:',
    `$${field}`,
  ],
});

module.exports = { movieWithMedia, actorWithMedia, sendImage, stripImage };
