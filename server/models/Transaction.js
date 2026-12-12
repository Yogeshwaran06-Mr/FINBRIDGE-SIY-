const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: [true, 'Business ID is required'],
      index: true,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Uploader user ID is required'],
    },
    transactionDate: {
      type: Date,
      required: [true, 'Transaction date is required'],
      index: true,
    },
    type: {
      type: String,
      required: [true, 'Transaction type is required'],
      enum: ['INCOME', 'EXPENSE', 'REPAYMENT'],
      uppercase: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      minlength: [2, 'Category must be at least 2 characters'],
      maxlength: [60, 'Category cannot exceed 60 characters'],
    },
    amount: {
      type: Number,
      required: [true, 'Transaction amount is required'],
      validate: {
        validator: (val) => typeof val === 'number' && Number.isFinite(val) && val > 0,
        message: 'Amount must be a finite number strictly greater than 0',
      },
    },
    currency: {
      type: String,
      required: true,
      enum: ['INR'],
      default: 'INR',
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [250, 'Description cannot exceed 250 characters'],
    },
    referenceId: {
      type: String,
      required: [true, 'Reference ID is required'],
      trim: true,
      maxlength: [80, 'Reference ID cannot exceed 80 characters'],
    },
    source: {
      type: String,
      required: true,
      enum: ['CSV_UPLOAD', 'MANUAL'],
      default: 'MANUAL',
    },
    isAnomaly: {
      type: Boolean,
      required: true,
      default: false,
    },
    anomalyFlags: {
      type: [String],
      enum: ['UNUSUAL_EXPENSE', 'DUPLICATE_TX', 'FREQUENCY_SPIKE'],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

transactionSchema.index({ businessId: 1, transactionDate: -1 });
transactionSchema.index({ businessId: 1, type: 1, transactionDate: -1 });
transactionSchema.index({ businessId: 1, referenceId: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);
