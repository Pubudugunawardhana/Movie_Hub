const Actor = require('../models/Actor');
const Movie = require('../models/Movie');
const { toDataUrl } = require('../middleware/upload');

exports.getActors = async (req, res) => {
  const actors = await Actor.find().sort({ name: 1 });
  res.json(actors);
};

exports.createActor = async (req, res) => {
  const name = String(req.body.name || '').trim();
  if (!name) return res.status(400).json({ message: 'Actor name is required' });

  const actor = await Actor.create({
    name,
    actor_id: Date.now(),
    ...(req.file && { photo_url: toDataUrl(req.file) }),
  });
  res.status(201).json(actor);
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
  res.json(actor);
};

exports.deleteActor = async (req, res) => {
  const actor = await Actor.findByIdAndDelete(req.params.id);
  if (!actor) return res.status(404).json({ message: 'Actor not found' });
  await Movie.updateMany({ actors: actor._id }, { $pull: { actors: actor._id } });
  res.json({ message: 'Actor deleted' });
};
