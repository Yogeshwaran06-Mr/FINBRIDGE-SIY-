const Alert = require('../models/Alert');
const Transaction = require('../models/Transaction');
const { ensureOwnedBusiness } = require('../middleware/ownershipMiddleware');
const analyticsService = require('../services/analyticsService');
const asyncHandler = require('../utils/asyncHandler');

async function loadBusinessTransactions(businessId, periodDays = null) {
  if (!periodDays) {
    return Transaction.find({ businessId }).sort({ transactionDate: 1 });
  }

  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - periodDays);

  let transactions = await Transaction.find({
    businessId,
    transactionDate: { $gte: cutoff },
  }).sort({ transactionDate: 1 });

  // Fall back to full historical ledger if uploaded sample CSV dates are older than cutoff
  if (transactions.length === 0) {
    transactions = await Transaction.find({ businessId }).sort({
      transactionDate: 1,
    });
  }

  return transactions;
}

const getSummary = asyncHandler(async (req, res) => {
  const { businessId, days = 30 } = req.query;
  const business = await ensureOwnedBusiness(businessId, req.user._id);
  const periodDays = Math.min(Math.max(Number(days) || 30, 1), 365);

  const transactions = await loadBusinessTransactions(business._id, periodDays);
  const summary = analyticsService.computeSummary(
    business,
    transactions,
    periodDays
  );

  res.status(200).json({
    success: true,
    data: summary,
  });
});

const getHealth = asyncHandler(async (req, res) => {
  const { businessId } = req.query;
  const business = await ensureOwnedBusiness(businessId, req.user._id);
  const transactions = await loadBusinessTransactions(business._id);

  const health = analyticsService.computeHealth(business, transactions);

  res.status(200).json({
    success: true,
    data: health,
  });
});

const getForecast = asyncHandler(async (req, res) => {
  const { businessId, horizonDays = 30 } = req.query;
  const business = await ensureOwnedBusiness(businessId, req.user._id);
  const horizon = Math.min(Math.max(Number(horizonDays) || 30, 7), 90);
  const transactions = await loadBusinessTransactions(business._id);

  const forecast = analyticsService.computeForecast(business, transactions, horizon);

  res.status(200).json({
    success: true,
    data: forecast,
  });
});

const getAlerts = asyncHandler(async (req, res) => {
  const { businessId, status, severity } = req.query;
  const business = await ensureOwnedBusiness(businessId, req.user._id);

  const filter = { businessId: business._id };
  if (status) filter.status = status;
  if (severity) filter.severity = severity;

  const [transactions, storedAlerts] = await Promise.all([
    loadBusinessTransactions(business._id),
    Alert.find(filter).sort({ detectedAt: -1 }),
  ]);

  const payload = analyticsService.computeAlertsAndRecommendations(
    business,
    transactions,
    storedAlerts
  );

  res.status(200).json({
    success: true,
    data: payload,
  });
});

const simulateScenario = asyncHandler(async (req, res) => {
  const { businessId } = req.body;
  const business = await ensureOwnedBusiness(businessId, req.user._id);
  const transactions = await loadBusinessTransactions(business._id);

  const result = analyticsService.runScenarioSimulation(
    business,
    transactions,
    req.body
  );

  res.status(200).json({
    success: true,
    data: result,
  });
});

module.exports = {
  getSummary,
  getHealth,
  getForecast,
  getAlerts,
  simulateScenario,
};
