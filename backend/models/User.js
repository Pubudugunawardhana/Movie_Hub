const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  email: { type: String, required: true, unique: true, trim: true },
  password: { type: String, required: true },
  subscribed: { type: Boolean, default: false },
  plan: { type: String, default: 'none' },
  isAdmin: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  resetPasswordToken: String,
  resetPasswordExpire: Date
}, { timestamps: true });

// Shape returned to the client (never includes password / reset tokens)
userSchema.methods.toPublicJSON = function toPublicJSON() {
  return {
    _id: this._id,
    name: this.name,
    email: this.email,
    isAdmin: this.isAdmin,
    isActive: this.isActive,
    subscribed: this.subscribed,
    plan: this.plan,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('User', userSchema);
