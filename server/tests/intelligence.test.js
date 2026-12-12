const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const { parseTransactionCsv } = require('../services/csvService');
const {
  calculateCashFlowSummary,
  forecastCashFlow,
} = require('../services/cashFlowService');
const { detectAnomalies } = require('../services/anomalyDetectionService');
const { WEIGHTS, calculateFHI } = require('../services/financialHealthService');
const { generateRecommendations } = require('../services/recommendationService');
const { simulateScenario } = require('../services/scenarioSimulationService');

async function loadDataset(filename) {
  const csvPath = path.join(__dirname, '..', '..', 'dataset', filename);
  const { validRows } = await parseTransactionCsv(csvPath);
  return validRows;
}

describe('FinBridge SIY Day 4 Financial Intelligence Engine Unit Tests', () => {
  it('calculates exact cash flow summaries across all three synthetic CSV datasets', async () => {
    const healthy = await loadDataset('healthy_business.csv');
    const stressed = await loadDataset('stressed_business.csv');
    const irregular = await loadDataset('irregular_business.csv');

    const sHealthy = calculateCashFlowSummary({ cashReserveBalance: 85000 }, healthy);
    assert.equal(sHealthy.transactionCount, 35);
    assert.equal(sHealthy.totalIncome, 352950);
    assert.equal(sHealthy.totalExpense, 134350);
    assert.equal(sHealthy.totalRepayment, 21500);
    assert.equal(sHealthy.netCashFlow, 197100);
    assert.equal(sHealthy.openingBalance, 85000);
    assert.equal(sHealthy.closingBalance, 282100);

    const sStressed = calculateCashFlowSummary({ cashReserveBalance: 32000 }, stressed);
    assert.equal(sStressed.transactionCount, 33);
    assert.equal(sStressed.totalIncome, 118900);
    assert.equal(sStressed.totalExpense, 184650);
    assert.equal(sStressed.totalRepayment, 96000);
    assert.equal(sStressed.netCashFlow, -161750);

    const sIrregular = calculateCashFlowSummary({ cashReserveBalance: 48000 }, irregular);
    assert.equal(sIrregular.transactionCount, 32);
    assert.equal(sIrregular.totalIncome, 132300);
    assert.equal(sIrregular.totalExpense, 213450);
    assert.equal(sIrregular.totalRepayment, 49000);
    assert.equal(sIrregular.netCashFlow, -130150);
  });

  it('computes 30-day cash flow forecasts with transparent assumptions and shortage detection', async () => {
    const healthy = await loadDataset('healthy_business.csv');
    const stressed = await loadDataset('stressed_business.csv');

    const fcHealthy = forecastCashFlow({ cashReserveBalance: 85000 }, healthy, 30);
    assert.equal(fcHealthy.status, 'READY');
    assert.equal(fcHealthy.dailyProjections.length, 30);
    assert.equal(fcHealthy.dailyProjections[0].isForecast, true);
    assert.equal(fcHealthy.deficitRiskFlag, false);
    assert.ok(fcHealthy.assumptions.avgDailyInflow > fcHealthy.assumptions.avgDailyOutflow);

    const fcStressed = forecastCashFlow({ cashReserveBalance: 32000 }, stressed, 30);
    assert.equal(fcStressed.deficitRiskFlag, true);
    assert.ok(fcStressed.projectedMinBalance < 0);
    assert.ok(fcStressed.shortageDates.length > 0);
  });

  it('calculates normalized 0-100 FHI component scores and exact weighted total', async () => {
    const healthy = await loadDataset('healthy_business.csv');
    const stressed = await loadDataset('stressed_business.csv');
    const irregular = await loadDataset('irregular_business.csv');

    const fhiHealthy = calculateFHI({ cashReserveBalance: 85000 }, healthy);
    const fhiStressed = calculateFHI({ cashReserveBalance: 32000 }, stressed);
    const fhiIrregular = calculateFHI({ cashReserveBalance: 48000 }, irregular);

    // Check every component is within [0, 100] and verify weighted sum formula manually
    for (const profile of [fhiHealthy, fhiStressed, fhiIrregular]) {
      let manualSum = 0;
      for (const comp of Object.values(profile.components)) {
        assert.ok(comp.score >= 0 && comp.score <= 100);
        manualSum += comp.score * comp.weight;
      }
      assert.ok(Math.abs(profile.fhiScore - Number(manualSum.toFixed(1))) <= 0.1);
    }

    assert.equal(WEIGHTS.cashFlowStability, 0.3);
    assert.equal(WEIGHTS.repaymentConsistency, 0.25);
    assert.equal(WEIGHTS.creditExposure, 0.2);
    assert.equal(WEIGHTS.expenseManagement, 0.15);
    assert.equal(WEIGHTS.transactionRegularity, 0.1);

    assert.ok(fhiHealthy.fhiScore >= 80);
    assert.equal(fhiHealthy.riskBand, 'HEALTHY');
    assert.ok(fhiStressed.fhiScore < 60);
    assert.ok(fhiIrregular.fhiScore < fhiHealthy.fhiScore);
  });

  it('detects duplicates, expense spikes, and frequency bursts in irregular_business.csv without false-flagging healthy_business.csv', async () => {
    const healthy = await loadDataset('healthy_business.csv');
    const irregular = await loadDataset('irregular_business.csv');

    const healthyAlerts = detectAnomalies(healthy);
    assert.equal(healthyAlerts.length, 0);

    const irregularAlerts = detectAnomalies(irregular);
    const types = new Set(irregularAlerts.map((a) => a.anomalyType));
    assert.ok(types.has('DUPLICATE_TRANSACTION'));
    assert.ok(types.has('UNUSUAL_EXPENSE'));
    assert.ok(types.has('IRREGULAR_FREQUENCY'));

    const dupCount = irregularAlerts.filter(
      (a) => a.anomalyType === 'DUPLICATE_TRANSACTION'
    ).length;
    assert.ok(dupCount >= 3);

    for (const alert of irregularAlerts) {
      assert.ok(alert.transactionId);
      assert.ok(alert.anomalyType);
      assert.ok(alert.severity);
      assert.ok(alert.explanation);
      assert.ok(alert.recommendedAction);
    }
  });

  it('generates structured deterministic recommendations with all required fields', async () => {
    const stressed = await loadDataset('stressed_business.csv');
    const summary = calculateCashFlowSummary({ cashReserveBalance: 32000 }, stressed);
    const anomalies = detectAnomalies(stressed);
    const fhi = calculateFHI({ cashReserveBalance: 32000 }, stressed, anomalies);
    const forecast = forecastCashFlow({ cashReserveBalance: 32000 }, stressed, 30);

    const recs = generateRecommendations({
      summary,
      fhi,
      forecast,
      anomalies,
      transactions: stressed,
    });

    assert.ok(recs.length >= 3);
    for (const rec of recs) {
      assert.ok(rec.problemIdentified);
      assert.ok(rec.supportingMetrics);
      assert.ok(rec.suggestedAction);
      assert.ok(rec.expectedBenefit);
      assert.ok(['HIGH', 'MEDIUM', 'LOW'].includes(rec.priorityLevel));
    }
  });

  it('runs individual and combined what-if scenario simulations accurately', async () => {
    const healthy = await loadDataset('healthy_business.csv');
    const biz = { cashReserveBalance: 85000 };

    const delay7 = simulateScenario(biz, healthy, { receivableDelayDays: 7 });
    const salesDrop20 = simulateScenario(biz, healthy, { incomeChangePercent: -20 });
    const expenseUp15 = simulateScenario(biz, healthy, { expenseChangePercent: 15 });
    const withEmi = simulateScenario(biz, healthy, { additionalMonthlyEmi: 20000 });
    const combined = simulateScenario(biz, healthy, {
      receivableDelayDays: 7,
      incomeChangePercent: -20,
      expenseChangePercent: 15,
      additionalMonthlyEmi: 20000,
    });

    assert.ok(delay7.balanceDifference < 0);
    assert.ok(salesDrop20.balanceDifference < 0);
    assert.ok(expenseUp15.balanceDifference < 0);
    assert.ok(withEmi.balanceDifference < 0);
    assert.ok(combined.balanceDifference < salesDrop20.balanceDifference);
    assert.ok(combined.assumptionsExplanation.length >= 4);
  });

  it('handles empty datasets and invalid transactions safely without throwing', () => {
    const emptySummary = calculateCashFlowSummary({ cashReserveBalance: 50000 }, []);
    assert.equal(emptySummary.transactionCount, 0);
    assert.equal(emptySummary.netCashFlow, 0);

    const emptyForecast = forecastCashFlow({ cashReserveBalance: 50000 }, []);
    assert.equal(emptyForecast.insufficientData, true);
    assert.equal(emptyForecast.dailyProjections.length, 30);

    const emptyFhi = calculateFHI({ cashReserveBalance: 50000 }, []);
    assert.equal(emptyFhi.insufficientData, true);
    assert.equal(emptyFhi.riskBand, 'INSUFFICIENT_DATA');

    const invalidRows = [
      null,
      { transactionDate: 'not-a-date', type: 'INCOME', amount: 1000 },
      { transactionDate: '2026-11-01', type: 'INVALID', amount: 1000 },
      { transactionDate: '2026-11-01', type: 'EXPENSE', amount: -500 },
      { transactionDate: '2026-11-01', type: 'EXPENSE', amount: 'NaN' },
    ];
    const invalidSummary = calculateCashFlowSummary({ cashReserveBalance: 10000 }, invalidRows);
    assert.equal(invalidSummary.transactionCount, 0);
    assert.deepEqual(detectAnomalies(invalidRows), []);
  });
});
