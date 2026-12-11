const Category = require('../models/Category');
const Movie = require('../models/Movie');
const { escapeRegex } = require('../utils/helpers');

exports.getCategories = async (req, res) => {
  const categories = await Category.find().sort({ name: 1 });
  res.json(categories);
};

exports.createCategory = async (req, res) => {
  const name = String(req.body.name || '').trim();
  if (!name) return res.status(400).json({ message: 'Category name is required' });

  const exists = await Category.findOne({ name: { $regex: `^${escapeRegex(name)}$`, $options: 'i' } });
  if (exists) return res.status(409).json({ message: 'Category already exists' });

  const category = await Category.create({ name, category_id: Date.now() });
  res.status(201).json(category);
};

exports.deleteCategory = async (req, res) => {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) return res.status(404).json({ message: 'Category not found' });
  await Movie.updateMany({ category: category._id }, { $unset: { category: '' } });
  res.json({ message: 'Category deleted' });
};
