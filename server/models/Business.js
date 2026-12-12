const mongoose = require('mongoose');

const businessSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner ID is required'],
      index: true,
    },
    businessName: {
      type: String,
      required: [true, 'Business name is required'],
      trim: true,
      minlength: [2, 'Business name must be at least 2 characters'],
      maxlength: [120, 'Business name cannot exceed 120 characters'],
    },
    businessType: {
      type: String,
      required: [true, 'Business type is required'],
      enum: ['RETAIL', 'WHOLESALE', 'MANUFACTURING', 'SERVICES', 'OTHER'],
      default: 'RETAIL',
    },
    industryCategory: {
      type: String,
      trim: true,
      maxlength: [80, 'Industry category cannot exceed 80 characters'],
    },
    gstNumber: {
      type: String,
      trim: true,
      uppercase: true,
      match: [
        /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
        'Invalid 15-character GSTIN format',
      ],
    },
    city: {
      type: String,
      trim: true,
      maxlength: 60,
    },
    state: {
      type: String,
      trim: true,
      maxlength: 60,
    },
    currency: {
      type: String,
      required: true,
      enum: ['INR'],
      default: 'INR',
    },
    monthlyFixedObligations: {
      type: Number,
      required: true,
      min: [0, 'Monthly fixed obligations cannot be negative'],
      default: 0,
    },
    cashReserveBalance: {
      type: Number,
      required: true,
      min: [0, 'Cash reserve balance cannot be negative'],
      default: 0,
    },
    activeLoanCount: {
      type: Number,
      required: true,
      min: [0, 'Active loan count cannot be negative'],
      default: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Active loan count must be an integer',
      },
    },
  },
  {
    timestamps: true,
  }
);

businessSchema.index({ ownerId: 1, createdAt: -1 });

module.exports = mongoose.model('Business', businessSchema);
