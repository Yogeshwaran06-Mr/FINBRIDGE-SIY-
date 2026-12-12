const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true,
    },
    relatedTransactionIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Transaction',
      },
    ],
    alertType: {
      type: String,
      required: true,
      enum: [
        'UNUSUAL_EXPENSE',
        'DUPLICATE_TRANSACTION',
        'CASH_CRUNCH_WARNING',
        'REPAYMENT_DUE_PRESSURE',
        'IRREGULAR_ACTIVITY',
      ],
    },
    severity: {
      type: String,
      required: true,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    recommendedAction: {
      type: String,
      trim: true,
      maxlength: 300,
    },
    status: {
      type: String,
      required: true,
      enum: ['UNREAD', 'ACKNOWLEDGED', 'RESOLVED'],
      default: 'UNREAD',
    },
    detectedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    resolvedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

alertSchema.index({ businessId: 1, status: 1, severity: 1, detectedAt: -1 });

module.exports = mongoose.model('Alert', alertSchema);
