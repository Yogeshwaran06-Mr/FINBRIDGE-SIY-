/**
 * Rule-Based Financial Anomaly Detection Service
 *
 * Detects:
 * 1. Duplicate transactions (exact referenceId or near-duplicate within 48h)
 * 2. Unusual expense spikes (statistical mean + 2*SD & median guard)
 * 3. Unexpected large payments (outflow far exceeding typical operating size)
 * 4. Irregular transaction frequency (abnormal single-day transaction bursts)
 * 5. Suspicious repayment patterns (clustered repayments or excessive burden)
 */

const { mean, sanitizeTransactions, stdDev } = require('./cashFlowService');

function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

function tokenJaccard(a = '', b = '') {
  const stop = new Set(['and', 'the', 'for', 'via', 'from', 'to', 'of', 'in']);
  const tok = (str) =>
    new Set(
      str
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length > 1 && !stop.has(w))
    );
  const setA = tok(a);
  const setB = tok(b);
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  for (const w of setA) {
    if (setB.has(w)) intersection += 1;
  }
  const union = new Set([...setA, ...setB]).size;
  return union === 0 ? 0 : intersection / union;
}

function detectAnomalies(rawTransactions = []) {
  const validTx = sanitizeTransactions(rawTransactions);
  if (validTx.length === 0) return [];

  const anomalies = [];
  const flaggedPairs = new Set();

  // 1. Duplicate Transactions (exact referenceId OR near-duplicate within 48 hours)
  for (let i = 0; i < validTx.length; i += 1) {
    for (let j = i + 1; j < validTx.length; j += 1) {
      const t1 = validTx[i];
      const t2 = validTx[j];
      const hoursDiff = Math.abs(t2.dateObj - t1.dateObj) / 3600000;

      const sameRef =
        t1.referenceId &&
        t2.referenceId &&
        t1.referenceId.toLowerCase() === t2.referenceId.toLowerCase();

      const sameTypeAndAmount =
        t1.type === t2.type && Math.abs(t1.amount - t2.amount) <= 0.01;
      const sameCategory =
        t1.category.toLowerCase() === t2.category.toLowerCase();
      const descSim = tokenJaccard(t1.description, t2.description);

      const isNearDuplicate =
        sameTypeAndAmount &&
        sameCategory &&
        hoursDiff <= 48 &&
        (descSim >= 0.45 || sameRef);

      if ((sameRef && sameTypeAndAmount) || isNearDuplicate) {
        const pairKey = `${i}-${j}`;
        if (!flaggedPairs.has(pairKey)) {
          flaggedPairs.add(pairKey);
          anomalies.push({
            transactionId: t2.id || t2.referenceId,
            relatedTransactionIds: [t1.id || t1.referenceId, t2.id || t2.referenceId],
            referenceId: t2.referenceId,
            anomalyType: 'DUPLICATE_TRANSACTION',
            severity: t2.amount >= 10000 ? 'HIGH' : 'MEDIUM',
            title: `Potential Duplicate ${t2.type} Payment`,
            explanation: `Matched two ${t2.type} entries of ₹${t2.amount.toLocaleString(
              'en-IN'
            )} in "${t2.category}" (${t1.dateKey} & ${t2.dateKey}, ref: ${
              t2.referenceId
            }).`,
            recommendedAction:
              'Verify invoice/UPI reference before approving additional transfers and request refund if debited twice.',
            detectedAt: t2.dateKey,
          });
        }
      }
    }
  }

  // 2. Unusual Expense Spikes & 3. Unexpected Large Payments (require >= 4 expenses to avoid false positives)
  const expenses = validTx.filter((t) => t.type === 'EXPENSE');
  if (expenses.length >= 4) {
    const allAmounts = expenses.map((e) => e.amount);
    const overallMedian = median(allAmounts);
    const overallMean = mean(allAmounts);
    const overallSd = stdDev(allAmounts);

    for (const exp of expenses) {
      const isStatisticalSpike =
        exp.amount > overallMean + 2.0 * overallSd &&
        exp.amount > 2.2 * overallMedian;
      const isUnexpectedLarge =
        exp.amount >= 25000 && exp.amount > 3.0 * overallMedian;

      if (isStatisticalSpike) {
        anomalies.push({
          transactionId: exp.id || exp.referenceId,
          relatedTransactionIds: [exp.id || exp.referenceId],
          referenceId: exp.referenceId,
          anomalyType: 'UNUSUAL_EXPENSE',
          severity: exp.amount >= 50000 ? 'HIGH' : 'MEDIUM',
          title: `Unusual Expense Spike in ${exp.category}`,
          explanation: `₹${exp.amount.toLocaleString(
            'en-IN'
          )} on ${exp.dateKey} is ${(exp.amount / Math.max(overallMedian, 1)).toFixed(
            1
          )}x your median expense of ₹${Math.round(overallMedian).toLocaleString(
            'en-IN'
          )}.`,
          recommendedAction:
            'Confirm whether this was a one-time emergency/capital outlay and adjust next 30-day cash reserve.',
          detectedAt: exp.dateKey,
        });
      } else if (isUnexpectedLarge) {
        anomalies.push({
          transactionId: exp.id || exp.referenceId,
          relatedTransactionIds: [exp.id || exp.referenceId],
          referenceId: exp.referenceId,
          anomalyType: 'UNEXPECTED_LARGE_PAYMENT',
          severity: 'MEDIUM',
          title: `Large Unplanned Outflow (${exp.category})`,
          explanation: `Single outflow of ₹${exp.amount.toLocaleString(
            'en-IN'
          )} on ${exp.dateKey} significantly exceeds typical operating payments.`,
          recommendedAction:
            'Review supplier bill and enforce owner approval for unscheduled outflows above ₹20,000.',
          detectedAt: exp.dateKey,
        });
      }
    }
  }

  // 4. Irregular Transaction Frequency (single-day burst detection)
  const dailyCounts = new Map();
  const dailyFirstTx = new Map();
  for (const tx of validTx) {
    dailyCounts.set(tx.dateKey, (dailyCounts.get(tx.dateKey) || 0) + 1);
    if (!dailyFirstTx.has(tx.dateKey)) dailyFirstTx.set(tx.dateKey, tx);
  }
  const counts = Array.from(dailyCounts.values());
  if (counts.length >= 5) {
    const avgCount = mean(counts);
    const sdCount = stdDev(counts);
    const burstThreshold = Math.max(4, avgCount + 2.0 * sdCount, 2.5 * avgCount);

    for (const [dateKey, count] of dailyCounts.entries()) {
      if (count >= burstThreshold) {
        const repTx = dailyFirstTx.get(dateKey);
        anomalies.push({
          transactionId: repTx.id || repTx.referenceId,
          relatedTransactionIds: validTx
            .filter((t) => t.dateKey === dateKey)
            .map((t) => t.id || t.referenceId),
          referenceId: repTx.referenceId,
          anomalyType: 'IRREGULAR_FREQUENCY',
          severity: count >= 6 ? 'HIGH' : 'MEDIUM',
          title: `Unusual Single-Day Activity Burst (${dateKey})`,
          explanation: `${count} transactions recorded on ${dateKey} vs. daily average of ${avgCount.toFixed(
            1
          )} entries.`,
          recommendedAction:
            'Audit same-day petty cash advances and split dispatches for missing receipts or control gaps.',
          detectedAt: dateKey,
        });
      }
    }
  }

  // 5. Suspicious Repayment Patterns (bunched repayments or heavy repayment ratio)
  const repayments = validTx.filter((t) => t.type === 'REPAYMENT');
  const totalIncome = validTx
    .filter((t) => t.type === 'INCOME')
    .reduce((s, t) => s + t.amount, 0);
  const totalRepayment = repayments.reduce((s, t) => s + t.amount, 0);

  if (repayments.length >= 4 && totalIncome > 0 && totalRepayment / totalIncome > 0.45) {
    const latestRep = repayments[repayments.length - 1];
    anomalies.push({
      transactionId: latestRep.id || latestRep.referenceId,
      relatedTransactionIds: repayments.map((r) => r.id || r.referenceId),
      referenceId: latestRep.referenceId,
      anomalyType: 'SUSPICIOUS_REPAYMENT_PATTERN',
      severity: 'HIGH',
      title: 'Heavy Debt Repayment Clustering Detected',
      explanation: `${repayments.length} repayments totaling ₹${totalRepayment.toLocaleString(
        'en-IN'
      )} consume ${Math.round(
        (totalRepayment / totalIncome) * 100
      )}% of recorded income.`,
      recommendedAction:
        'Consolidate overlapping short-term supplier/NBFC repayments to ease immediate liquidity strain.',
      detectedAt: latestRep.dateKey,
    });
  }

  return anomalies;
}

function annotateTransactionsWithAnomalies(rawTransactions = []) {
  const anomalies = detectAnomalies(rawTransactions);
  const flagMap = new Map();

  for (const alert of anomalies) {
    for (const id of alert.relatedTransactionIds || [alert.transactionId]) {
      if (!flagMap.has(id)) flagMap.set(id, new Set());
      flagMap.get(id).add(alert.anomalyType);
    }
  }

  return sanitizeTransactions(rawTransactions).map((tx) => {
    const key = tx.id || tx.referenceId;
    const flags = Array.from(flagMap.get(key) || []);
    return {
      ...tx,
      isAnomaly: flags.length > 0,
      anomalyFlags: flags,
    };
  });
}

module.exports = {
  detectAnomalies,
  annotateTransactionsWithAnomalies,
};
