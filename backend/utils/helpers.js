const jwt = require('jsonwebtoken');

const escapeRegex = (str = '') => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const signToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const isValidEmail = (email = '') => /^\S+@\S+\.\S+$/.test(String(email));

// Case-insensitive collation so existing mixed-case emails still match
const EMAIL_COLLATION = { locale: 'en', strength: 2 };

module.exports = { escapeRegex, signToken, isValidEmail, EMAIL_COLLATION };
