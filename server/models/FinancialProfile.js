const mongoose = require('mongoose');

const componentScoreSchema = new mongoose.Schema(
  {
    score: { type: Number, required: true, min: 0, max: 100 },
    weight: { type: Number, required: true, min: 0, max: 1 },
    weightedContribution: { type: Number, required: true, min: 0, max: 100 },
    explanation: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const financialProfileSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true,
    },
    calculatedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    periodStart: {
      type: Date,
      required: true,
    },
    periodEnd: {
      type: Date,
      required: true,
      validate: {
        validator(value) {
          return !this.periodStart || value >= this.periodStart;
        },
        message: 'periodEnd must be greater than or equal to periodStart',
      },
    },
    fhiScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    riskBand: {
      type: String,
      required: true,
      enum: ['HEALTHY', 'MODERATE', 'STRESSED', 'CRITICAL'],
    },
    components: {
      cashFlowStability: { type: componentScoreSchema, required: true },
      repaymentConsistency: { type: componentScoreSchema, required: true },
      creditExposure: { type: componentScoreSchema, required: true },
      expenseManagement: { type: componentScoreSchema, required: true },
      transactionRegularity: { type: componentScoreSchema, required: true },
    },
    totalIncome: { type: Number, required: true, min: 0 },
    totalExpense: { type: Number, required: true, min: 0 },
    totalRepayment: { type: Number, required: true, min: 0 },
    netCashFlow: { type: Number, required: true },
    dailyBurnRate: { type: Number, required: true, min: 0 },
    runwayDays: { type: Number, required: true, min: 0 },
  },
  {
    timestamps: true,
  }
);

financialProfileSchema.index({ businessId: 1, calculatedAt: -1 });

module.exports = mongoose.model('FinancialProfile', financialProfileSchema);
