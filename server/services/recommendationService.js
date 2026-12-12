/**
 * Deterministic Financial Recommendation Engine
 *
 * Generates explainable MSME recommendations from:
 * - Cash flow shortages
 * - Increasing expenses
 * - Delayed collections
 * - Repayment pressure
 * - Unusual transactions (anomalies)
 * - Low financial health scores
 */

function generateRecommendations({
  summary = {},
  fhi = {},
  forecast = {},
  anomalies = [],
  transactions = [],
}) {
  const recommendations = [];

  if (summary.transactionCount === 0 || fhi.insufficientData) {
    recommendations.push({
      id: 'rec-insufficient-data',
      category: 'DATA_COMPLETENESS',
      problemIdentified: 'Insufficient transaction history for predictive analysis',
      supportingMetrics: `${summary.transactionCount || 0} valid transactions available`,
      suggestedAction:
        'Upload at least 30 days of sales, expense, and repayment records via CSV.',
      expectedBenefit:
        'Unlocks accurate Financial Health Index scoring, anomaly alerts, and 30-day cash forecasts.',
      priorityLevel: 'HIGH',
    });
    return recommendations;
  }

  // 1. Cash flow shortage warning
  if (forecast.deficitRiskFlag || forecast.projectedMinBalance < 15000) {
    recommendations.push({
      id: 'rec-cash-shortage',
      category: 'CASH_FLOW_SHORTAGE',
      problemIdentified: forecast.deficitRiskFlag
        ? 'Projected cash deficit within the next 30 days'
        : 'Projected cash buffer drops below ₹15,000 safety cushion',
      supportingMetrics: `Minimum projected balance: ₹${Math.round(
        forecast.projectedMinBalance || 0
      ).toLocaleString('en-IN')} (on ${forecast.minBalanceDate || 'upcoming cycle'})`,
      suggestedAction:
        'Defer non-urgent bulk inventory restocking by 7 days and hold daily UPI sales before scheduled EMIs.',
      expectedBenefit:
        'Prevents bounced vendor/EMI payments and protects working-capital continuity.',
      priorityLevel: 'HIGH',
    });
  }

  // 2. Increasing / high operating expenses
  const expenseRatio = summary.totalExpense / Math.max(summary.totalIncome, 1);
  if (expenseRatio > 0.72) {
    recommendations.push({
      id: 'rec-high-expenses',
      category: 'EXPENSE_MANAGEMENT',
      problemIdentified: 'Operating expenses consume a disproportionate share of revenue',
      supportingMetrics: `Expense-to-Income ratio: ${Math.round(
        expenseRatio * 100
      )}% (Expenses ₹${summary.totalExpense.toLocaleString(
        'en-IN'
      )} vs. Income ₹${summary.totalIncome.toLocaleString('en-IN')})`,
      suggestedAction:
        'Audit top 2 expense categories and split large wholesale purchases into weekly batches.',
      expectedBenefit:
        'Targeting a 10% expense trim frees ~₹' +
        Math.round(summary.totalExpense * 0.1).toLocaleString('en-IN') +
        ' in monthly cash.',
      priorityLevel: expenseRatio > 0.95 ? 'HIGH' : 'MEDIUM',
    });
  }

  // 3. Delayed collections check
  const delayedTx = transactions.filter((t) =>
    /delay|late|overdue|partial/i.test(`${t.description} ${t.category}`)
  );
  if (delayedTx.length > 0 || summary.netCashFlow < 0) {
    recommendations.push({
      id: 'rec-delayed-collections',
      category: 'COLLECTIONS',
      problemIdentified: 'Delayed B2B customer collections slowing cash inflows',
      supportingMetrics: `${delayedTx.length} delayed/partial settlement indicators; Net cash flow: ₹${summary.netCashFlow.toLocaleString(
        'en-IN'
      )}`,
      suggestedAction:
        'Send automated UPI payment links 48 hours before due dates and require 50% advance on overdue accounts.',
      expectedBenefit:
        'Shortens receivable turnaround by 5–7 days and reduces reliance on costly short-term credit.',
      priorityLevel: 'HIGH',
    });
  }

  // 4. Repayment pressure
  const repayRatio = summary.totalRepayment / Math.max(summary.totalIncome, 1);
  if (repayRatio > 0.25) {
    recommendations.push({
      id: 'rec-repayment-pressure',
      category: 'REPAYMENT_PRESSURE',
      problemIdentified: 'Elevated loan and supplier repayment pressure on cash flow',
      supportingMetrics: `Repayments total ₹${summary.totalRepayment.toLocaleString(
        'en-IN'
      )} (${Math.round(repayRatio * 100)}% of income)`,
      suggestedAction:
        'Avoid adding new short-term credit lines and explore consolidating high-cost supplier advances.',
      expectedBenefit:
        'Lowers monthly debt-service ratio below 20% and improves FHI Credit Exposure.',
      priorityLevel: repayRatio > 0.4 ? 'HIGH' : 'MEDIUM',
    });
  }

  // 5. Unusual / duplicate transactions
  const dupAlerts = anomalies.filter(
    (a) => a.anomalyType === 'DUPLICATE_TRANSACTION'
  );
  const spikeAlerts = anomalies.filter((a) =>
    ['UNUSUAL_EXPENSE', 'UNEXPECTED_LARGE_PAYMENT'].includes(a.anomalyType)
  );
  if (dupAlerts.length > 0 || spikeAlerts.length > 0) {
    recommendations.push({
      id: 'rec-anomalies',
      category: 'ANOMALY_CONTROL',
      problemIdentified: 'Suspected duplicate payments or unbudgeted expense spikes detected',
      supportingMetrics: `${dupAlerts.length} potential duplicates and ${spikeAlerts.length} expense spikes flagged`,
      suggestedAction:
        'Reconcile flagged reference IDs with suppliers and enforce dual-check approval above ₹15,000.',
      expectedBenefit:
        'Recovers duplicate cash leakage and prevents unapproved mid-month outflows.',
      priorityLevel: 'HIGH',
    });
  }

  // 6. Low Financial Health Index
  if (typeof fhi.fhiScore === 'number' && fhi.fhiScore < 65) {
    recommendations.push({
      id: 'rec-low-fhi',
      category: 'FINANCIAL_HEALTH',
      problemIdentified: `Financial Health Index is below healthy threshold (${fhi.fhiScore}/100)`,
      supportingMetrics: `Risk Band: ${fhi.riskBand}; Cash Stability: ${fhi.components?.cashFlowStability?.score}/100`,
      suggestedAction:
        'Use the Scenario Simulator to test a 10% expense reduction combined with faster collections before taking credit.',
      expectedBenefit:
        'Builds a 30-day operating cash cushion and strengthens credit readiness.',
      priorityLevel: 'MEDIUM',
    });
  }

  // Positive maintenance recommendation if business is healthy
  if (recommendations.length === 0) {
    recommendations.push({
      id: 'rec-healthy-maintain',
      category: 'GROWTH_READINESS',
      problemIdentified: 'Healthy liquidity with no critical risks flagged',
      supportingMetrics: `FHI ${fhi.fhiScore}/100 (${fhi.riskBand}); Net Cash Flow +₹${summary.netCashFlow.toLocaleString(
        'en-IN'
      )}`,
      suggestedAction:
        'Maintain current weekly inventory cycle and set aside 10% of monthly surplus into a dedicated emergency reserve.',
      expectedBenefit:
        'Sustains 80+ FHI score and positions the business strongly for formal working-capital terms.',
      priorityLevel: 'LOW',
    });
  }

  return recommendations;
}

module.exports = {
  generateRecommendations,
};
