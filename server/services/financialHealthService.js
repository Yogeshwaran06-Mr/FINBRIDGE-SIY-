/**
 * Explainable Financial Health Index (FHI) Service
 *
 * Weights:
 * - Cash Flow Stability:   30%
 * - Repayment Consistency: 25%
 * - Credit Exposure:       20%
 * - Expense Management:    15%
 * - Transaction Regularity:10%
 *
 * Disclaimer: Prototype operational financial indicator only; not an official credit score.
 */

const {
  calculateCashFlowSummary,
  mean,
  sanitizeTransactions,
  stdDev,
} = require('./cashFlowService');
const { detectAnomalies } = require('./anomalyDetectionService');

const WEIGHTS = {
  cashFlowStability: 0.3,
  repaymentConsistency: 0.25,
  creditExposure: 0.2,
  expenseManagement: 0.15,
  transactionRegularity: 0.1,
};

function clamp(val, min = 0, max = 100) {
  return Math.max(min, Math.min(max, val));
}

function getRiskBand(score) {
  if (score >= 80) return { riskBand: 'HEALTHY', riskLevel: 'Low Risk' };
  if (score >= 60) return { riskBand: 'MODERATE', riskLevel: 'Moderate Risk' };
  if (score >= 40) return { riskBand: 'STRESSED', riskLevel: 'Elevated Risk' };
  return { riskBand: 'CRITICAL', riskLevel: 'High Risk' };
}

function calculateFHI(business = {}, rawTransactions = [], precomputedAnomalies = null) {
  const validTx = sanitizeTransactions(rawTransactions);
  const anomalies = precomputedAnomalies || detectAnomalies(validTx);
  const summary = calculateCashFlowSummary(business, validTx);

  if (validTx.length < 5) {
    return {
      insufficientData: true,
      disclaimer:
        'Prototype operational health metric only; not an official credit score.',
      fhiScore: 0,
      riskBand: 'INSUFFICIENT_DATA',
      riskLevel: 'Insufficient History',
      transactionCount: validTx.length,
      components: {
        cashFlowStability: {
          name: 'Cash-Flow Stability',
          score: 0,
          weight: WEIGHTS.cashFlowStability,
          weightPercent: 30,
          weightedContribution: 0,
          explanation: 'Upload at least 5 transactions to compute cash-flow stability.',
        },
        repaymentConsistency: {
          name: 'Repayment Consistency',
          score: 0,
          weight: WEIGHTS.repaymentConsistency,
          weightPercent: 25,
          weightedContribution: 0,
          explanation: 'Insufficient transaction history to evaluate repayments.',
        },
        creditExposure: {
          name: 'Credit Exposure',
          score: 0,
          weight: WEIGHTS.creditExposure,
          weightPercent: 20,
          weightedContribution: 0,
          explanation: 'Insufficient transaction history to evaluate credit burden.',
        },
        expenseManagement: {
          name: 'Expense Management',
          score: 0,
          weight: WEIGHTS.expenseManagement,
          weightPercent: 15,
          weightedContribution: 0,
          explanation: 'Insufficient transaction history to evaluate expenses.',
        },
        transactionRegularity: {
          name: 'Transaction Regularity',
          score: 0,
          weight: WEIGHTS.transactionRegularity,
          weightPercent: 10,
          weightedContribution: 0,
          explanation: 'Insufficient transaction history to evaluate regularity.',
        },
      },
      positiveIndicators: [],
      improvementAreas: [
        'Upload at least 14–30 days of CSV transactions to unlock your full Financial Health Index.',
      ],
    };
  }

  // 1. Cash-Flow Stability (30%)
  const weeklyNets = summary.weeklySeries.map((w) => w.netCashFlow);
  const positiveWeeks = weeklyNets.filter((n) => n > 0).length;
  const positiveWeekRatio = weeklyNets.length
    ? positiveWeeks / weeklyNets.length
    : 0;
  const meanNet = mean(weeklyNets);
  const sdNet = stdDev(weeklyNets);
  const cv = Math.min(2.0, sdNet / (Math.abs(meanNet) + 1000));
  const surplusAnchor = summary.netCashFlow > 0 ? 1 : 0.35;
  const cfsScore = Math.round(
    clamp((60 * positiveWeekRatio + 40 * (1 - cv / 2.0)) * surplusAnchor)
  );

  // 2. Repayment Consistency (25%)
  const repayments = validTx.filter((t) => t.type === 'REPAYMENT');
  let rcScore = 85; // Neutral-positive if no active repayments
  if (repayments.length > 0) {
    let running = summary.openingBalance;
    let coveredCount = 0;
    const repayByDay = new Map();
    for (const r of repayments) {
      repayByDay.set(r.dateKey, (repayByDay.get(r.dateKey) || 0) + r.amount);
    }
    for (const d of summary.dailySeries) {
      running += d.income - d.expense;
      if (repayByDay.has(d.date)) {
        running -= repayByDay.get(d.date);
        if (running >= 0) coveredCount += 1;
      }
    }
    const coverageRatio = coveredCount / Math.max(repayByDay.size, 1);
    const hasDuplicateRepay = anomalies.some(
      (a) =>
        a.anomalyType === 'DUPLICATE_TRANSACTION' &&
        a.title.includes('REPAYMENT')
    );
    const hasHeavyCluster = anomalies.some(
      (a) => a.anomalyType === 'SUSPICIOUS_REPAYMENT_PATTERN'
    );
    const penalty = (hasDuplicateRepay ? 15 : 0) + (hasHeavyCluster ? 18 : 0);
    rcScore = Math.round(clamp(40 + 60 * coverageRatio - penalty));
  }

  // 3. Credit Exposure (20%)
  let ceScore = 90;
  if (summary.totalRepayment > 0) {
    const rir = summary.totalRepayment / Math.max(summary.totalIncome, 1);
    const dscr =
      Math.max(0, summary.totalIncome - summary.totalExpense) /
      Math.max(summary.totalRepayment, 1);
    const baseRir =
      rir <= 0.1
        ? 100
        : rir >= 0.55
        ? 0
        : 100 * (1 - (rir - 0.1) / 0.45);
    const dscrAdj = dscr >= 1.5 ? 10 : dscr < 1.0 ? -20 : 0;
    ceScore = Math.round(clamp(baseRir + dscrAdj));
  }

  // 4. Expense Management (15%)
  const eir = summary.totalExpense / Math.max(summary.totalIncome, 1);
  const baseEir =
    eir <= 0.6
      ? 100
      : eir >= 1.25
      ? 0
      : 100 * (1 - (eir - 0.6) / 0.65);
  const expenseAnomalies = anomalies.filter((a) =>
    ['UNUSUAL_EXPENSE', 'UNEXPECTED_LARGE_PAYMENT', 'DUPLICATE_TRANSACTION'].includes(
      a.anomalyType
    )
  ).length;
  const emScore = Math.round(clamp(baseEir - Math.min(35, expenseAnomalies * 8)));

  // 5. Transaction Regularity (10%)
  const activeDays = summary.dailySeries.length;
  const activeRatio = activeDays / Math.max(summary.periodDays, 1);
  const freqSpikes = anomalies.filter(
    (a) => a.anomalyType === 'IRREGULAR_FREQUENCY'
  ).length;
  const trScore = Math.round(
    clamp(100 * Math.min(1, activeRatio / 0.65) - Math.min(30, freqSpikes * 15))
  );

  const fhiScore = Number(
    (
      cfsScore * WEIGHTS.cashFlowStability +
      rcScore * WEIGHTS.repaymentConsistency +
      ceScore * WEIGHTS.creditExposure +
      emScore * WEIGHTS.expenseManagement +
      trScore * WEIGHTS.transactionRegularity
    ).toFixed(1)
  );

  const { riskBand, riskLevel } = getRiskBand(fhiScore);

  const positiveIndicators = [];
  const improvementAreas = [];

  if (summary.netCashFlow > 0) {
    positiveIndicators.push(
      `Positive net cash flow of ₹${summary.netCashFlow.toLocaleString('en-IN')} over ${summary.periodDays} days.`
    );
  } else {
    improvementAreas.push(
      `Net cash flow is negative (-₹${Math.abs(summary.netCashFlow).toLocaleString(
        'en-IN'
      )}); focus on closing receivable gaps and trimming non-essential spend.`
    );
  }

  if (rcScore >= 75) {
    positiveIndicators.push('Debt and supplier repayments are well covered on schedule.');
  } else {
    improvementAreas.push(
      'Repayment obligations are straining available cash reserves.'
    );
  }

  if (anomalies.length === 0) {
    positiveIndicators.push('No duplicate payments or unusual expense spikes detected.');
  } else {
    improvementAreas.push(
      `${anomalies.length} transaction anomalies detected—review flagged entries promptly.`
    );
  }

  if (eir > 0.75) {
    improvementAreas.push(
      `Operating expenses consume ${Math.round(
        eir * 100
      )}% of income; target <= 65% for healthier margins.`
    );
  } else {
    positiveIndicators.push(
      `Controlled operating expense ratio (${Math.round(eir * 100)}% of income).`
    );
  }

  return {
    insufficientData: false,
    disclaimer:
      'Prototype operational financial indicator only; not an official credit score.',
    fhiScore,
    riskBand,
    riskLevel,
    calculatedAt: new Date().toISOString(),
    transactionCount: validTx.length,
    components: {
      cashFlowStability: {
        name: 'Cash-Flow Stability',
        score: cfsScore,
        weight: WEIGHTS.cashFlowStability,
        weightPercent: 30,
        weightedContribution: Number((cfsScore * WEIGHTS.cashFlowStability).toFixed(2)),
        explanation: `${positiveWeeks}/${Math.max(
          weeklyNets.length,
          1
        )} weeks cash-positive with net cash flow of ₹${summary.netCashFlow.toLocaleString(
          'en-IN'
        )}.`,
      },
      repaymentConsistency: {
        name: 'Repayment Consistency',
        score: rcScore,
        weight: WEIGHTS.repaymentConsistency,
        weightPercent: 25,
        weightedContribution: Number(
          (rcScore * WEIGHTS.repaymentConsistency).toFixed(2)
        ),
        explanation:
          repayments.length === 0
            ? 'No loan/credit repayments recorded in window.'
            : `${repayments.length} repayments totaling ₹${summary.totalRepayment.toLocaleString(
                'en-IN'
              )} evaluated against daily buffers.`,
      },
      creditExposure: {
        name: 'Credit Exposure',
        score: ceScore,
        weight: WEIGHTS.creditExposure,
        weightPercent: 20,
        weightedContribution: Number((ceScore * WEIGHTS.creditExposure).toFixed(2)),
        explanation: `Repayments represent ${Math.round(
          (summary.totalRepayment / Math.max(summary.totalIncome, 1)) * 100
        )}% of recorded income.`,
      },
      expenseManagement: {
        name: 'Expense Management',
        score: emScore,
        weight: WEIGHTS.expenseManagement,
        weightPercent: 15,
        weightedContribution: Number((emScore * WEIGHTS.expenseManagement).toFixed(2)),
        explanation: `Operating expenses are ${Math.round(
          eir * 100
        )}% of income with ${expenseAnomalies} flagged expense/duplicate alerts.`,
      },
      transactionRegularity: {
        name: 'Transaction Regularity',
        score: trScore,
        weight: WEIGHTS.transactionRegularity,
        weightPercent: 10,
        weightedContribution: Number(
          (trScore * WEIGHTS.transactionRegularity).toFixed(2)
        ),
        explanation: `Active ledger entries recorded on ${activeDays} of ${summary.periodDays} days (${freqSpikes} burst days).`,
      },
    },
    positiveIndicators,
    improvementAreas,
  };
}

module.exports = {
  WEIGHTS,
  getRiskBand,
  calculateFHI,
};
