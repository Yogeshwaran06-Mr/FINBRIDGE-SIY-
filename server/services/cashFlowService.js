/**
 * Cash Flow Analytics & 30-Day Forecasting Service
 *
 * Uses transparent statistical methods:
 * - Historical daily/weekly/monthly aggregation
 * - Exponential Moving Average (EMA) with day-of-week baseline multipliers
 * - Explicit repayment schedule overlay
 * - 80% uncertainty band (+/- 1.28 * sigma * sqrt(t))
 */

function toDateKey(input) {
  const dt = new Date(input);
  if (Number.isNaN(dt.getTime())) return null;
  return dt.toISOString().slice(0, 10);
}

function sanitizeTransactions(transactions = []) {
  if (!Array.isArray(transactions)) return [];
  return transactions
    .filter((tx) => {
      if (!tx) return false;
      const dateKey = toDateKey(tx.transactionDate);
      const amount = Number(tx.amount);
      const type = String(tx.type || '').toUpperCase();
      return (
        Boolean(dateKey) &&
        Number.isFinite(amount) &&
        amount > 0 &&
        ['INCOME', 'EXPENSE', 'REPAYMENT'].includes(type)
      );
    })
    .map((tx) => ({
      ...tx,
      id: tx.id || (tx._id ? tx._id.toString() : undefined),
      dateKey: toDateKey(tx.transactionDate),
      dateObj: new Date(`${toDateKey(tx.transactionDate)}T00:00:00.000Z`),
      type: String(tx.type).toUpperCase(),
      category: String(tx.category || 'Uncategorized').trim(),
      amount: Number(tx.amount),
      description: String(tx.description || '').trim(),
      referenceId: String(tx.referenceId || '').trim(),
    }))
    .sort((a, b) => a.dateObj - b.dateObj);
}

function mean(values) {
  if (!values.length) return 0;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

function stdDev(values) {
  if (values.length < 2) return 0;
  const avg = mean(values);
  const variance =
    values.reduce((sum, v) => sum + (v - avg) ** 2, 0) / values.length;
  return Math.sqrt(variance);
}

function computeEMA(values, alpha = 0.25) {
  if (!values.length) return 0;
  let ema = values[0];
  for (let i = 1; i < values.length; i += 1) {
    ema = alpha * values[i] + (1 - alpha) * ema;
  }
  return ema;
}

function calculateCashFlowSummary(business = {}, rawTransactions = [], periodDays = 30) {
  const validTx = sanitizeTransactions(rawTransactions);
  const openingBalance = Math.max(0, Number(business?.cashReserveBalance) || 0);

  let totalIncome = 0;
  let totalExpense = 0;
  let totalRepayment = 0;
  const dailyMap = new Map();
  const categoryMap = new Map();
  const weeklyMap = new Map();

  for (const tx of validTx) {
    if (!dailyMap.has(tx.dateKey)) {
      dailyMap.set(tx.dateKey, {
        date: tx.dateKey,
        income: 0,
        expense: 0,
        repayment: 0,
        outflow: 0,
        net: 0,
        isForecast: false,
      });
    }
    const dayEntry = dailyMap.get(tx.dateKey);

    if (tx.type === 'INCOME') {
      totalIncome += tx.amount;
      dayEntry.income += tx.amount;
    } else if (tx.type === 'EXPENSE') {
      totalExpense += tx.amount;
      dayEntry.expense += tx.amount;
      dayEntry.outflow += tx.amount;
    } else if (tx.type === 'REPAYMENT') {
      totalRepayment += tx.amount;
      dayEntry.repayment += tx.amount;
      dayEntry.outflow += tx.amount;
    }
    dayEntry.net = dayEntry.income - dayEntry.outflow;

    const catKey = `${tx.type}::${tx.category}`;
    if (!categoryMap.has(catKey)) {
      categoryMap.set(catKey, { category: tx.category, type: tx.type, total: 0 });
    }
    categoryMap.get(catKey).total += tx.amount;
  }

  const dailySeries = Array.from(dailyMap.values()).sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  // Build continuous calendar span for accurate burn/weekly buckets
  let spanDays = Math.max(Number(periodDays) || 30, 1);
  if (dailySeries.length >= 2) {
    const startMs = new Date(`${dailySeries[0].date}T00:00:00.000Z`).getTime();
    const endMs = new Date(
      `${dailySeries[dailySeries.length - 1].date}T00:00:00.000Z`
    ).getTime();
    spanDays = Math.max(1, Math.round((endMs - startMs) / 86400000) + 1);
  } else if (dailySeries.length === 1) {
    spanDays = 1;
  }

  // Group into 7-day chronological buckets relative to first transaction
  if (dailySeries.length > 0) {
    const firstMs = new Date(`${dailySeries[0].date}T00:00:00.000Z`).getTime();
    for (const day of dailySeries) {
      const dayMs = new Date(`${day.date}T00:00:00.000Z`).getTime();
      const weekIdx = Math.floor((dayMs - firstMs) / (7 * 86400000)) + 1;
      const label = `Wk ${weekIdx}`;
      if (!weeklyMap.has(label)) {
        weeklyMap.set(label, { label, income: 0, expenses: 0, netCashFlow: 0 });
      }
      const wk = weeklyMap.get(label);
      wk.income += day.income;
      wk.expenses += day.outflow;
      wk.netCashFlow += day.net;
    }
  }

  let runningBalance = openingBalance;
  for (const day of dailySeries) {
    runningBalance += day.net;
    day.closingBalance = Math.round(runningBalance);
  }

  const totalOutflow = totalExpense + totalRepayment;
  const netCashFlow = totalIncome - totalOutflow;
  const closingBalance = openingBalance + netCashFlow;
  const dailyBurnRate = Number((totalOutflow / spanDays).toFixed(2));
  const dailyIncomeRate = totalIncome / spanDays;
  const netDailyBurn = Math.max(0, dailyBurnRate - dailyIncomeRate);
  const runwayDays =
    validTx.length === 0
      ? 0
      : netDailyBurn === 0
      ? 365
      : Math.max(0, Math.floor(Math.max(0, closingBalance) / netDailyBurn));

  return {
    currency: business?.currency || 'INR',
    periodDays: spanDays,
    transactionCount: validTx.length,
    openingBalance,
    closingBalance,
    totalIncome,
    totalExpense,
    totalRepayment,
    totalOutflow,
    netCashFlow,
    dailyBurnRate,
    runwayDays,
    dailySeries,
    weeklySeries: Array.from(weeklyMap.values()),
    categoryBreakdown: Array.from(categoryMap.values()).sort(
      (a, b) => b.total - a.total
    ),
  };
}

function buildCalendarDaySeries(validTx) {
  if (!validTx.length) return [];
  const start = new Date(validTx[0].dateObj);
  const end = new Date(validTx[validTx.length - 1].dateObj);
  const byDate = new Map();

  for (const tx of validTx) {
    if (!byDate.has(tx.dateKey)) {
      byDate.set(tx.dateKey, { income: 0, expense: 0, repayment: 0 });
    }
    const row = byDate.get(tx.dateKey);
    if (tx.type === 'INCOME') row.income += tx.amount;
    else if (tx.type === 'EXPENSE') row.expense += tx.amount;
    else if (tx.type === 'REPAYMENT') row.repayment += tx.amount;
  }

  const series = [];
  const cursor = new Date(start);
  while (cursor <= end) {
    const key = cursor.toISOString().slice(0, 10);
    const val = byDate.get(key) || { income: 0, expense: 0, repayment: 0 };
    series.push({
      dateKey: key,
      dayOfWeek: cursor.getUTCDay(),
      dayOfMonth: cursor.getUTCDate(),
      income: val.income,
      expense: val.expense,
      repayment: val.repayment,
      net: val.income - (val.expense + val.repayment),
    });
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return series;
}

function forecastCashFlow(business = {}, rawTransactions = [], horizonDays = 30) {
  const validTx = sanitizeTransactions(rawTransactions);
  const safeHorizon = Math.min(Math.max(Number(horizonDays) || 30, 7), 90);
  const summary = calculateCashFlowSummary(business, validTx);
  const baselineBalance = summary.openingBalance;

  if (validTx.length < 3) {
    const startAnchor = new Date();
    const flatDaily = [];
    for (let i = 1; i <= safeHorizon; i += 1) {
      const dt = new Date(startAnchor);
      dt.setUTCDate(dt.getUTCDate() + i);
      flatDaily.push({
        day: `Day ${i}`,
        date: dt.toISOString().slice(0, 10),
        dateLabel: dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
        expectedInflow: 0,
        expectedOutflow: 0,
        projectedBalance: baselineBalance,
        lowerBound: baselineBalance,
        upperBound: baselineBalance,
        isForecast: true,
      });
    }
    return {
      status: 'INSUFFICIENT_HISTORY',
      method: 'EMA_DAY_OF_WEEK_BASELINE_V1',
      horizonDays: safeHorizon,
      insufficientData: true,
      disclaimer:
        'Insufficient transaction history (< 3 valid entries). Showing flat baseline reserve; not a live AI prediction.',
      baselineBalance,
      projectedEndBalance: baselineBalance,
      projectedMinBalance: baselineBalance,
      minBalanceDate: flatDaily[0]?.date || null,
      deficitRiskFlag: baselineBalance <= 0,
      shortageDates: baselineBalance <= 0 ? flatDaily.map((d) => d.date) : [],
      dailyProjections: flatDaily,
      weeklyProjections: [],
      assumptions: {
        alpha: 0.25,
        historicalDays: summary.periodDays,
        avgDailyInflow: 0,
        avgDailyOutflow: 0,
        volatilitySD: 0,
        scheduledRepaymentDays: [],
      },
    };
  }

  const calSeries = buildCalendarDaySeries(validTx);
  const incomes = calSeries.map((d) => d.income);
  const expenses = calSeries.map((d) => d.expense);
  const nets = calSeries.map((d) => d.net);

  const emaInflow = computeEMA(incomes, 0.25);
  const emaExpense = computeEMA(expenses, 0.25);
  const avgInflow = mean(incomes);
  const avgExpense = mean(expenses);

  // Blend EMA and overall mean for stability on noisy MSME ledgers
  const baseDailyInflow = 0.6 * emaInflow + 0.4 * avgInflow;
  const baseDailyExpense = 0.6 * emaExpense + 0.4 * avgExpense;
  const volatilitySD = stdDev(nets);

  // Day-of-week seasonal multipliers
  const dowInflowSums = Array(7).fill(0);
  const dowCounts = Array(7).fill(0);
  for (const d of calSeries) {
    dowInflowSums[d.dayOfWeek] += d.income;
    dowCounts[d.dayOfWeek] += 1;
  }
  const dowMultipliers = dowInflowSums.map((sum, idx) => {
    if (!dowCounts[idx] || avgInflow <= 0) return 1;
    const rawMult = sum / dowCounts[idx] / avgInflow;
    return Math.min(1.45, Math.max(0.65, rawMult));
  });

  // Extract recurring repayment schedule by day-of-month
  const repaymentByDom = new Map();
  for (const tx of validTx) {
    if (tx.type === 'REPAYMENT') {
      const dom = tx.dateObj.getUTCDate();
      repaymentByDom.set(dom, (repaymentByDom.get(dom) || 0) + tx.amount);
    }
  }
  // Average if history spans multiple months
  const monthsSpanned = Math.max(1, calSeries.length / 30);
  for (const [dom, total] of repaymentByDom.entries()) {
    repaymentByDom.set(dom, Math.round(total / monthsSpanned));
  }

  const lastHistDate = new Date(validTx[validTx.length - 1].dateObj);
  let projectedBalance = baselineBalance;
  const dailyProjections = [];
  const shortageDates = [];
  let projectedMinBalance = baselineBalance;
  let minBalanceDate = null;

  for (let i = 1; i <= safeHorizon; i += 1) {
    const dt = new Date(lastHistDate);
    dt.setUTCDate(dt.getUTCDate() + i);
    const dow = dt.getUTCDay();
    const dom = dt.getUTCDate();

    const expectedInflow = Math.round(baseDailyInflow * dowMultipliers[dow]);
    const scheduledRepayment = repaymentByDom.get(dom) || 0;
    const expectedOutflow = Math.round(baseDailyExpense + scheduledRepayment);

    projectedBalance = Math.round(projectedBalance + expectedInflow - expectedOutflow);
    const bandWidth = Math.round(1.28 * volatilitySD * Math.sqrt(i));

    const dateStr = dt.toISOString().slice(0, 10);
    if (projectedBalance < projectedMinBalance || minBalanceDate === null) {
      projectedMinBalance = projectedBalance;
      minBalanceDate = dateStr;
    }
    if (projectedBalance < 0) {
      shortageDates.push(dateStr);
    }

    dailyProjections.push({
      day: `Day ${i}`,
      date: dateStr,
      dateLabel: dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      expectedInflow,
      expectedOutflow,
      scheduledRepayment,
      projectedBalance,
      lowerBound: projectedBalance - bandWidth,
      upperBound: projectedBalance + bandWidth,
      isForecast: true,
    });
  }

  // Group into weekly forecast summary
  const weeklyProjections = [];
  for (let w = 0; w < Math.ceil(dailyProjections.length / 7); w += 1) {
    const slice = dailyProjections.slice(w * 7, (w + 1) * 7);
    weeklyProjections.push({
      week: `Week ${w + 1}`,
      inflow: slice.reduce((s, d) => s + d.expectedInflow, 0),
      outflow: slice.reduce((s, d) => s + d.expectedOutflow, 0),
      projectedBalance: slice[slice.length - 1].projectedBalance,
    });
  }

  return {
    status: 'READY',
    method: 'EMA_DAY_OF_WEEK_BASELINE_V1',
    horizonDays: safeHorizon,
    insufficientData: false,
    disclaimer:
      'Statistical baseline forecast using EMA and day-of-week seasonality on recorded ledger entries. Not a guaranteed or official financial prediction.',
    baselineBalance,
    projectedEndBalance:
      dailyProjections[dailyProjections.length - 1]?.projectedBalance ?? baselineBalance,
    projectedMinBalance,
    minBalanceDate,
    deficitRiskFlag: shortageDates.length > 0,
    shortageDates,
    dailyProjections,
    weeklyProjections,
    assumptions: {
      alpha: 0.25,
      historicalDays: calSeries.length,
      avgDailyInflow: Math.round(baseDailyInflow),
      avgDailyOutflow: Math.round(baseDailyExpense),
      volatilitySD: Math.round(volatilitySD),
      scheduledRepaymentDays: Array.from(repaymentByDom.keys()),
    },
  };
}

module.exports = {
  sanitizeTransactions,
  calculateCashFlowSummary,
  forecastCashFlow,
  mean,
  stdDev,
};
