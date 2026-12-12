/**
 * Analytics Orchestration Service
 *
 * Coordinates modular intelligence engines:
 * - cashFlowService
 * - financialHealthService
 * - anomalyDetectionService
 * - recommendationService
 * - scenarioSimulationService
 */

const {
  calculateCashFlowSummary,
  forecastCashFlow,
} = require('./cashFlowService');
const { detectAnomalies } = require('./anomalyDetectionService');
const { calculateFHI } = require('./financialHealthService');
const { generateRecommendations } = require('./recommendationService');
const { simulateScenario } = require('./scenarioSimulationService');

function computeSummary(business, transactions = [], periodDays = 30) {
  return calculateCashFlowSummary(business, transactions, periodDays);
}

function computeHealth(business, transactions = []) {
  const summary = calculateCashFlowSummary(business, transactions);
  const anomalies = detectAnomalies(transactions);
  const fhi = calculateFHI(business, transactions, anomalies);
  const forecast = forecastCashFlow(business, transactions, 30);
  const recommendations = generateRecommendations({
    summary,
    fhi,
    forecast,
    anomalies,
    transactions,
  });

  return {
    status: fhi.insufficientData ? 'INSUFFICIENT_DATA' : 'READY',
    businessId: business._id ? business._id.toString() : business.id,
    ...fhi,
    recommendations,
  };
}

function computeForecast(business, transactions = [], horizonDays = 30) {
  const forecast = forecastCashFlow(business, transactions, horizonDays);
  return {
    businessId: business._id ? business._id.toString() : business.id,
    ...forecast,
  };
}

function computeAlertsAndRecommendations(business, transactions = [], storedAlerts = []) {
  const summary = calculateCashFlowSummary(business, transactions);
  const anomalies = detectAnomalies(transactions);
  const forecast = forecastCashFlow(business, transactions, 30);
  const fhi = calculateFHI(business, transactions, anomalies);

  const forecastAlerts = [];
  if (forecast.deficitRiskFlag) {
    forecastAlerts.push({
      transactionId: null,
      anomalyType: 'CASH_CRUNCH_WARNING',
      severity: 'HIGH',
      title: 'Projected Cash Deficit Within 30 Days',
      explanation: `Statistical baseline forecast projects balance dropping to ₹${forecast.projectedMinBalance.toLocaleString(
        'en-IN'
      )} on ${forecast.minBalanceDate}.`,
      recommendedAction:
        'Accelerate pending collections or defer non-essential outflows in the Scenario Simulator.',
      detectedAt: forecast.minBalanceDate,
    });
  }

  const combinedAlerts = [...forecastAlerts, ...anomalies];
  const recommendations = generateRecommendations({
    summary,
    fhi,
    forecast,
    anomalies,
    transactions,
  });

  return {
    status: 'READY',
    businessId: business._id ? business._id.toString() : business.id,
    alertCount: combinedAlerts.length,
    alerts: combinedAlerts,
    storedAlerts,
    recommendations,
  };
}

function runScenarioSimulation(business, transactions = [], params = {}) {
  const simulation = simulateScenario(business, transactions, params);
  return {
    businessId: business._id ? business._id.toString() : business.id,
    ...simulation,
  };
}

module.exports = {
  computeSummary,
  computeHealth,
  computeForecast,
  computeAlertsAndRecommendations,
  runScenarioSimulation,
};
