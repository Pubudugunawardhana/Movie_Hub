const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const sendEmail = require('../utils/emailService');
const { signToken, isValidEmail, EMAIL_COLLATION } = require('../utils/helpers');

const MIN_PASSWORD = 6;

const authResponse = (user) => ({ token: signToken(user._id), ...user.toPublicJSON() });

exports.register = async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!name || !isValidEmail(email)) {
    return res.status(400).json({ message: 'Please provide a valid name and email' });
  }
  if (password.length < MIN_PASSWORD) {
    return res.status(400).json({ message: `Password must be at least ${MIN_PASSWORD} characters` });
  }

  const exists = await User.findOne({ email }).collation(EMAIL_COLLATION);
  if (exists) return res.status(409).json({ message: 'An account with this email already exists' });

  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json(authResponse(user));
};

exports.login = async (req, res) => {
  const email = String(req.body.email || '').trim();
  const password = String(req.body.password || '');
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });

  const user = await User.findOne({ email }).collation(EMAIL_COLLATION);
  // Same message for unknown email and wrong password (prevents account enumeration)
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  if (!user.isActive) {
    return res.status(403).json({ message: 'Your account has been deactivated. Please contact support.' });
  }

  res.json(authResponse(user));
};

exports.forgotPassword = async (req, res) => {
  const genericMessage = 'If an account exists for that email, a reset link has been sent.';
  const email = String(req.body.email || '').trim();
  if (!isValidEmail(email)) return res.status(400).json({ message: 'Please provide a valid email' });

  const user = await User.findOne({ email }).collation(EMAIL_COLLATION);
  if (!user) return res.json({ message: genericMessage });

  const resetToken = crypto.randomBytes(32).toString('hex');
  user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.resetPasswordExpire = Date.now() + 15 * 60 * 1000; // 15 minutes
  await user.save({ validateBeforeSave: false });

  const frontendUrl = (process.env.FRONTEND_URL || 'http://localhost:5173').split(',')[0].trim();
  const resetUrl = `${frontendUrl}/reset-password/${resetToken}`;

  try {
    await sendEmail({
      email: user.email,
      subject: 'Reset your MovieHub password',
      message: `You requested a password reset. Open this link within 15 minutes to choose a new password:\n\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #ddd; padding: 24px; border-radius: 12px;">
          <h2 style="color: #e50914; text-align: center;">MovieHub Password Reset</h2>
          <p>You requested a password reset. Click the button below to choose a new password. This link is valid for 15 minutes.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" style="background-color: #e50914; color: white; padding: 14px 26px; text-decoration: none; border-radius: 8px; font-weight: bold;">Reset Password</a>
          </div>
          <p>If you did not request this, please ignore this email.</p>
          <hr style="border: 0; border-top: 1px solid #eee;">
          <p style="font-size: 12px; color: #888; text-align: center;">MovieHub Team</p>
        </div>`,
    });
  } catch (err) {
    console.error('Reset email failed:', err.message);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });
    return res.status(500).json({ message: 'Email could not be sent. Please try again later.' });
  }

  res.json({ message: genericMessage });
};

exports.resetPassword = async (req, res) => {
  const password = String(req.body.password || '');
  if (password.length < MIN_PASSWORD) {
    return res.status(400).json({ message: `Password must be at least ${MIN_PASSWORD} characters` });
  }

  const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({ resetPasswordToken: hashed, resetPasswordExpire: { $gt: Date.now() } });
  if (!user) return res.status(400).json({ message: 'This reset link is invalid or has expired' });

  user.password = await bcrypt.hash(password, 10);
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  res.json({ message: 'Password reset successful. You can now sign in.' });
};
