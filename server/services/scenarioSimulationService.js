/**
 * What-If Scenario Simulation Service
 *
 * Supports individual and combined scenarios:
 * - Customer payments delayed by N days (default test preset: 7 days)
 * - Daily sales change % (e.g., -20%)
 * - Inventory/operating expense change % (e.g., +15%)
 * - Additional monthly EMI introduced (INR)
 */

const { forecastCashFlow } = require('./cashFlowService');
const { getRiskBand } = require('./financialHealthService');

function assessForecastRisk(forecast) {
  if (forecast.deficitRiskFlag) {
    return { code: 'HIGH_RISK', label: 'High Risk — Projected Cash Deficit' };
  }
  if (forecast.projectedMinBalance < 25000) {
    return { code: 'ELEVATED_RISK', label: 'Elevated Risk — Tight Cash Buffer' };
  }
  return { code: 'LOW_RISK', label: 'Low Risk — Comfortable Buffer' };
}

function simulateScenario(business = {}, rawTransactions = [], rawParams = {}) {
  const incomeChangePercent = Number(
    rawParams.incomeChangePercent ?? rawParams.salesChangePct ?? 0
  );
  const expenseChangePercent = Number(
    rawParams.expenseChangePercent ?? rawParams.expenseChangePct ?? 0
  );
  const receivableDelayDays = Math.max(
    0,
    Math.min(60, Math.round(Number(rawParams.receivableDelayDays ?? rawParams.paymentDelayDays ?? 0)))
  );
  const additionalMonthlyEmi = Math.max(
    0,
    Number(rawParams.additionalMonthlyEmi ?? rawParams.newEmi ?? 0)
  );

  const horizonDays = 30;
  const original = forecastCashFlow(business, rawTransactions, horizonDays);

  const incomeMult = 1 + incomeChangePercent / 100;
  const expenseMult = 1 + expenseChangePercent / 100;
  const dailyAdditionalEmi = additionalMonthlyEmi / 30;

  let simBalance = original.baselineBalance;
  let simulatedMinBalance = simBalance;
  let simMinDate = original.dailyProjections[0]?.date || null;
  const simulatedShortageDates = [];

  // Shift inflows forward by receivableDelayDays to model delayed customer settlements
  const basePoints = original.dailyProjections;
  const simulatedDaily = basePoints.map((pt, idx) => {
    const delayedInflow =
      receivableDelayDays === 0
        ? pt.expectedInflow
        : idx < receivableDelayDays
        ? pt.expectedInflow * 0.45 // partial cash retail continues while B2B receivables wait
        : basePoints[idx - receivableDelayDays].expectedInflow;

    const simInflow = Math.max(0, Math.round(delayedInflow * incomeMult));
    const simOutflow = Math.max(
      0,
      Math.round(pt.expectedOutflow * expenseMult + dailyAdditionalEmi)
    );

    simBalance = Math.round(simBalance + simInflow - simOutflow);

    if (simBalance < simulatedMinBalance) {
      simulatedMinBalance = simBalance;
      simMinDate = pt.date;
    }
    if (simBalance < 0) {
      simulatedShortageDates.push(pt.date);
    }

    return {
      day: pt.day,
      date: pt.date,
      dateLabel: pt.dateLabel,
      originalBalance: pt.projectedBalance,
      simulatedInflow: simInflow,
      simulatedOutflow: simOutflow,
      simulatedBalance: simBalance,
    };
  });

  const simulatedEndBalance =
    simulatedDaily[simulatedDaily.length - 1]?.simulatedBalance ??
    original.baselineBalance;

  const originalRisk = assessForecastRisk(original);
  const simulatedRisk = assessForecastRisk({
    deficitRiskFlag: simulatedShortageDates.length > 0,
    projectedMinBalance: simulatedMinBalance,
  });

  const riskOrder = { LOW_RISK: 0, ELEVATED_RISK: 1, HIGH_RISK: 2 };
  const riskDirection =
    riskOrder[simulatedRisk.code] > riskOrder[originalRisk.code]
      ? 'DEGRADED'
      : riskOrder[simulatedRisk.code] < riskOrder[originalRisk.code]
      ? 'IMPROVED'
      : 'UNCHANGED';

  const balanceDifference = simulatedEndBalance - original.projectedEndBalance;
  const minBalanceDifference = simulatedMinBalance - original.projectedMinBalance;

  const assumptionsApplied = [];
  if (receivableDelayDays > 0) {
    assumptionsApplied.push(
      `Customer/B2B inflows delayed by ${receivableDelayDays} days (55% of inflows deferred by ${receivableDelayDays} days while immediate counter cash continues).`
    );
  }
  if (incomeChangePercent !== 0) {
    assumptionsApplied.push(
      `Daily sales inflows adjusted by ${incomeChangePercent > 0 ? '+' : ''}${incomeChangePercent}%.`
    );
  }
  if (expenseChangePercent !== 0) {
    assumptionsApplied.push(
      `Operating/inventory outflows adjusted by ${expenseChangePercent > 0 ? '+' : ''}${expenseChangePercent}%.`
    );
  }
  if (additionalMonthlyEmi > 0) {
    assumptionsApplied.push(
      `Additional monthly EMI of ₹${additionalMonthlyEmi.toLocaleString(
        'en-IN'
      )} amortized at ₹${Math.round(dailyAdditionalEmi).toLocaleString('en-IN')}/day.`
    );
  }
  if (assumptionsApplied.length === 0) {
    assumptionsApplied.push('No parameter shocks applied; simulated matches baseline.');
  }

  return {
    status: 'PROTOTYPE_SIMULATION',
    disclaimer:
      'Transparent rule-based 30-day stress simulation. Does not modify stored transactions.',
    parameters: {
      incomeChangePercent,
      expenseChangePercent,
      receivableDelayDays,
      additionalMonthlyEmi,
    },
    originalForecast: {
      baselineBalance: original.baselineBalance,
      projectedEndBalance: original.projectedEndBalance,
      projectedMinBalance: original.projectedMinBalance,
      deficitRiskFlag: original.deficitRiskFlag,
      dailyProjections: original.dailyProjections,
    },
    simulatedForecast: {
      baselineBalance: original.baselineBalance,
      projectedEndBalance: simulatedEndBalance,
      projectedMinBalance: simulatedMinBalance,
      minBalanceDate: simMinDate,
      deficitRiskFlag: simulatedShortageDates.length > 0,
      shortageDates: simulatedShortageDates,
      dailyProjections: simulatedDaily,
    },
    balanceDifference,
    minBalanceDifference,
    liquidityRiskChange: {
      beforeRisk: originalRisk,
      afterRisk: simulatedRisk,
      direction: riskDirection,
      estimatedRiskBand: getRiskBand(
        simulatedShortageDates.length > 0 ? 35 : simulatedMinBalance < 25000 ? 55 : 78
      ).riskBand,
    },
    assumptionsExplanation: assumptionsApplied,
    impactSummary: `Simulated Day-30 balance is ₹${simulatedEndBalance.toLocaleString(
      'en-IN'
    )} (${balanceDifference >= 0 ? '+' : ''}₹${balanceDifference.toLocaleString(
      'en-IN'
    )} vs. baseline). Risk status: ${simulatedRisk.label}.`,
  };
}

module.exports = {
  simulateScenario,
};
