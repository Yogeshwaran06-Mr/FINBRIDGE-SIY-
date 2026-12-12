const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [100, 'Full name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
      minlength: 60,
      select: false,
    },
    phone: {
      type: String,
      trim: true,
      match: [/^[0-9+\-\s]{10,15}$/, 'Please provide a valid phone number'],
    },
    role: {
      type: String,
      required: true,
      enum: ['OWNER', 'ANALYST'],
      default: 'OWNER',
    },
    isActive: {
      type: Boolean,
      required: true,
      default: true,
    },
    lastLoginAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.methods.toSafeObject = function toSafeObject() {
  return {
    id: this._id.toString(),
    fullName: this.fullName,
    email: this.email,
    phone: this.phone || '',
    role: this.role,
    isActive: this.isActive,
    lastLoginAt: this.lastLoginAt || null,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('User', userSchema);
