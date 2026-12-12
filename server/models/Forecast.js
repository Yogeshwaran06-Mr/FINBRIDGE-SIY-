const mongoose = require('mongoose');

const dailyProjectionSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true },
    expectedInflow: { type: Number, required: true, min: 0 },
    expectedOutflow: { type: Number, required: true, min: 0 },
    projectedBalance: { type: Number, required: true },
    lowerBound: { type: Number, required: true },
    upperBound: { type: Number, required: true },
  },
  { _id: false }
);

const forecastSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true,
    },
    generatedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    horizonDays: {
      type: Number,
      required: true,
      min: 7,
      max: 90,
      default: 30,
    },
    method: {
      type: String,
      required: true,
      default: 'EMA_SEASONAL_BASELINE_V1',
    },
    baselineBalance: {
      type: Number,
      required: true,
    },
    projectedEndBalance: {
      type: Number,
      required: true,
    },
    projectedMinBalance: {
      type: Number,
      required: true,
    },
    deficitRiskFlag: {
      type: Boolean,
      required: true,
      default: false,
    },
    dailyProjections: {
      type: [dailyProjectionSchema],
      required: true,
    },
    assumptions: {
      avgDailyInflow: { type: Number, default: 0 },
      avgDailyOutflow: { type: Number, default: 0 },
      volatilitySD: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
  }
);

forecastSchema.index({ businessId: 1, generatedAt: -1 });

module.exports = mongoose.model('Forecast', forecastSchema);
