const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Review = require('../models/Review');
const { isValidEmail, signToken, EMAIL_COLLATION } = require('../utils/helpers');

exports.getUserProfile = async (req, res) => {
  res.json(req.user.toPublicJSON());
};

exports.updateUserProfile = async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  const { name, email, password } = req.body;

  if (name !== undefined) {
    if (!String(name).trim()) return res.status(400).json({ message: 'Name cannot be empty' });
    user.name = String(name).trim();
  }

  if (email !== undefined && String(email).trim().toLowerCase() !== user.email.toLowerCase()) {
    const normalized = String(email).trim().toLowerCase();
    if (!isValidEmail(normalized)) return res.status(400).json({ message: 'Please provide a valid email' });
    const taken = await User.findOne({ email: normalized, _id: { $ne: user._id } }).collation(EMAIL_COLLATION);
    if (taken) return res.status(409).json({ message: 'That email is already in use' });
    user.email = normalized;
  }

  if (password) {
    if (String(password).length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
    user.password = await bcrypt.hash(String(password), 10);
  }

  await user.save();
  res.json({ token: signToken(user._id), ...user.toPublicJSON() });
};

exports.deleteAccount = async (req, res) => {
  if (req.user.isAdmin) {
    return res.status(400).json({ message: 'Admin accounts cannot be self-deleted' });
  }
  await Promise.all([
    Review.deleteMany({ user: req.user._id }),
    User.findByIdAndDelete(req.user._id),
  ]);
  res.json({ message: 'Account deleted' });
};

exports.getAllUsers = async (req, res) => {
  const users = await User.find({}).select('-password -resetPasswordToken -resetPasswordExpire').sort({ isAdmin: -1, createdAt: -1 });
  res.json(users);
};

exports.toggleUserStatus = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (user.isAdmin) return res.status(400).json({ message: 'Cannot deactivate an admin user' });

  user.isActive = !user.isActive;
  await user.save();
  res.json(user.toPublicJSON());
};

exports.deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (user.isAdmin) return res.status(400).json({ message: 'Admin users cannot be deleted' });

  await Promise.all([
    Review.deleteMany({ user: user._id }),
    user.deleteOne(),
  ]);
  res.json({ message: 'User deleted successfully' });
};
