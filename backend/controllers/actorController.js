const Actor = require('../models/Actor');
const Movie = require('../models/Movie');
const { toDataUrl } = require('../middleware/upload');
const { actorWithMedia, sendImage, stripImage } = require('../utils/media');

exports.getActors = async (req, res) => {
  const actors = await Actor.aggregate([
    { $sort: { name: 1 } },
    { $set: { photo_url: stripImage('photo_url') } },
  ]);
  res.json(actors.map((a) => actorWithMedia(req, a)));
};

exports.getActorPhoto = async (req, res) => {
  const actor = await Actor.findById(req.params.id).select('photo_url').lean();
  sendImage(res, actor?.photo_url);
};

exports.createActor = async (req, res) => {
  const name = String(req.body.name || '').trim();
  if (!name) return res.status(400).json({ message: 'Actor name is required' });

  const actor = await Actor.create({
    name,
    actor_id: Date.now(),
    ...(req.file && { photo_url: toDataUrl(req.file) }),
  });
  res.status(201).json(actorWithMedia(req, actor));
};

exports.updateActor = async (req, res) => {
  const update = {};
  if (req.body.name !== undefined) {
    const name = String(req.body.name).trim();
    if (!name) return res.status(400).json({ message: 'Actor name is required' });
    update.name = name;
  }
  if (req.file) update.photo_url = toDataUrl(req.file);

  const actor = await Actor.findByIdAndUpdate(req.params.id, update, { returnDocument: 'after', runValidators: true });
  if (!actor) return res.status(404).json({ message: 'Actor not found' });
  res.json(actorWithMedia(req, actor));
};

exports.deleteActor = async (req, res) => {
  const actor = await Actor.findByIdAndDelete(req.params.id);
  if (!actor) return res.status(404).json({ message: 'Actor not found' });
  await Movie.updateMany({ actors: actor._id }, { $pull: { actors: actor._id } });
  res.json({ message: 'Actor deleted' });
};
