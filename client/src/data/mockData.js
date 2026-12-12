/**
 * ISOLATED PROTOTYPE DEMONSTRATION DATA
 * Derived from Day 1 synthetic MSME datasets:
 * - dataset/healthy_business.csv
 * - dataset/stressed_business.csv
 * - dataset/irregular_business.csv
 *
 * Clearly labelled as sample/demo data. Does not represent real bank accounts or live AI predictions.
 */

export const DEMO_USER = {
  id: 'demo-user-001',
  fullName: 'Ramesh Agarwal',
  email: 'ramesh@agarwaltraders.in',
  phone: '+91 98765 43210',
  role: 'OWNER',
};

export const DEMO_BUSINESS = {
  id: 'demo-biz-healthy',
  businessName: 'Shree Ganesh Kirana & Mart',
  businessType: 'RETAIL',
  city: 'Jaipur',
  state: 'Rajasthan',
  currency: 'INR',
  gstNumber: '08ABCDE1234F1Z5',
  monthlyFixedObligations: 31000,
  cashReserveBalance: 85000,
};

function buildDailyForecast(startBalance, dailyInflow, dailyOutflow, spikeDays = {}) {
  const rows = [];
  let bal = startBalance;
  for (let i = 0; i < 30; i += 1) {
    const dayNum = i + 1;
    const dateObj = new Date(2026, 11, 10 + i);
    const dateLabel = dateObj.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
    });
    const weekendBoost = dayNum % 7 === 5 || dayNum % 7 === 6 ? 2200 : 0;
    const inflow = dailyInflow + weekendBoost;
    const outflow = dailyOutflow + (spikeDays[dayNum] || 0);
    bal = Math.round(bal + inflow - outflow);

    rows.push({
      day: `Day ${dayNum}`,
      dateLabel,
      inflow,
      outflow,
      projectedBalance: bal,
      lowerBound: Math.round(bal - 5500 - i * 240),
      upperBound: Math.round(bal + 5500 + i * 240),
    });
  }
  return rows;
}

export const SAMPLE_DATASET_PROFILES = {
  healthy: {
    id: 'healthy',
    sourceFile: 'dataset/healthy_business.csv',
    label: 'Healthy Business (healthy_business.csv)',
    business: {
      id: 'demo-biz-healthy',
      businessName: 'Shree Ganesh Kirana & Mart',
      businessType: 'RETAIL',
      city: 'Jaipur',
      state: 'Rajasthan',
      currency: 'INR',
      cashReserveBalance: 85000,
      monthlyFixedObligations: 31000,
    },
    summary: {
      totalIncome: 352950,
      totalExpenses: 134350,
      totalRepayments: 21500,
      netCashFlow: 197100,
      availableBalance: 85000,
      outstandingCredit: 21500,
      incomeDelta: '35 sample entries • Regular sales',
      expenseDelta: '38.1% expense-to-income ratio',
      netDelta: 'Positive surplus across all 4 weeks',
    },
    weeklyCashFlow: [
      { label: 'Wk 1', income: 86050, expenses: 28050, netCashFlow: 58000 },
      { label: 'Wk 2', income: 93800, expenses: 46650, netCashFlow: 47150 },
      { label: 'Wk 3', income: 76500, expenses: 24150, netCashFlow: 52350 },
      { label: 'Wk 4', income: 96600, expenses: 57000, netCashFlow: 39600 },
    ],
    monthlyCashFlow: [
      { label: 'Jul', income: 310000, expenses: 148000, netCashFlow: 162000 },
      { label: 'Aug', income: 325000, expenses: 151000, netCashFlow: 174000 },
      { label: 'Sep', income: 318000, expenses: 149500, netCashFlow: 168500 },
      { label: 'Oct', income: 342000, expenses: 158000, netCashFlow: 184000 },
      { label: 'Nov', income: 352950, expenses: 155850, netCashFlow: 197100 },
    ],
    health: {
      score: 88,
      riskLevel: 'Low Risk',
      status: 'Healthy — Strong Liquidity & Discipline',
      statusTone: 'emerald',
      components: [
        {
          key: 'cashFlowStability',
          name: 'Cash-Flow Stability',
          weight: 30,
          score: 91,
          summary: 'Positive net cash flow in every week of the 30-day cycle.',
          explanation: 'Steady daily POS and UPI retail counter collections keep weekly cash surpluses predictable.',
        },
        {
          key: 'repaymentConsistency',
          name: 'Repayment Consistency',
          weight: 25,
          score: 92,
          summary: 'MUDRA loan EMI (₹12,500) and supplier credit (₹9,000) paid on schedule.',
          explanation: 'All debt and wholesale credit obligations cleared without bunching or late fees.',
        },
        {
          key: 'creditExposure',
          name: 'Credit Exposure',
          weight: 20,
          score: 88,
          summary: 'Repayments represent only 6.1% of gross monthly revenue.',
          explanation: 'Low debt-service burden leaves ample working capital buffer.',
        },
        {
          key: 'expenseManagement',
          name: 'Expense Management',
          weight: 15,
          score: 84,
          summary: 'Controlled inventory restocking and zero duplicate charges.',
          explanation: 'Operating costs track steadily below 40% of monthly sales.',
        },
        {
          key: 'transactionRegularity',
          name: 'Transaction Regularity',
          weight: 10,
          score: 82,
          summary: 'Consistent daily store cadence across 30 days.',
          explanation: 'Regular retail inflows and predictable fortnightly wage cycles.',
        },
      ],
      positiveIndicators: [
        'Positive net cash flow of ₹1,97,100 across 35 sample transactions.',
        'Zero duplicate charges or unexplained expense spikes detected.',
        'Timely B2B hostel and office pantry collections.',
      ],
      improvementAreas: [
        'Maintain a minimum ₹75,000 working-capital reserve ahead of seasonal restocking.',
        'Continue fortnightly wholesale ordering to avoid idle stock.',
      ],
    },
    transactions: [
      { id: 'hl-1', transactionDate: '2026-11-30', type: 'INCOME', category: 'Retail Sales', amount: 20700, description: 'Month-end retail sales and timely credit card settlements', referenceId: 'HL-20261130-035', status: 'Completed' },
      { id: 'hl-2', transactionDate: '2026-11-29', type: 'EXPENSE', category: 'Inventory Purchase', amount: 12900, description: 'Scheduled monthly inventory top-up from distributor', referenceId: 'HL-20261129-034', status: 'Completed' },
      { id: 'hl-3', transactionDate: '2026-11-28', type: 'INCOME', category: 'Retail Sales', amount: 22100, description: 'End-of-month grocery and staples sales', referenceId: 'HL-20261128-033', status: 'Completed' },
      { id: 'hl-4', transactionDate: '2026-11-25', type: 'EXPENSE', category: 'Staff Wages', amount: 16000, description: 'Second fortnight helper salaries paid on schedule', referenceId: 'HL-20261125-030', status: 'Completed' },
      { id: 'hl-5', transactionDate: '2026-11-24', type: 'INCOME', category: 'B2B Supply', amount: 15600, description: 'On-time office pantry supply settlement INV-129', referenceId: 'HL-20261124-029', status: 'Completed' },
      { id: 'hl-6', transactionDate: '2026-11-20', type: 'REPAYMENT', category: 'Supplier Credit', amount: 9000, description: 'Scheduled 15-day trade credit settlement to grain wholesaler', referenceId: 'HL-20261120-025', status: 'Completed' },
      { id: 'hl-7', transactionDate: '2026-11-16', type: 'INCOME', category: 'B2B Supply', amount: 14800, description: 'Timely weekly hostel provision invoice INV-121 payment', referenceId: 'HL-20261116-021', status: 'Completed' },
      { id: 'hl-8', transactionDate: '2026-11-05', type: 'REPAYMENT', category: 'Loan EMI', amount: 12500, description: 'Monthly MUDRA working capital term loan EMI auto-debit', referenceId: 'HL-20261105-008', status: 'Completed' },
      { id: 'hl-9', transactionDate: '2026-11-03', type: 'EXPENSE', category: 'Shop Rent', amount: 15000, description: 'Monthly shop lease payment to landlord via NEFT', referenceId: 'HL-20261103-004', status: 'Completed' },
      { id: 'hl-10', transactionDate: '2026-11-01', type: 'INCOME', category: 'Retail Sales', amount: 18450, description: 'Daily POS and UPI kirana counter sales', referenceId: 'HL-20261101-001', status: 'Completed' },
    ],
    alerts: [
      {
        id: 'hl-a1',
        severity: 'info',
        title: 'Healthy Surplus Buffer Maintained',
        message: 'Sample ledger shows +₹1,97,100 net surplus with steady retail and B2B collections.',
        action: 'Consider allocating surplus toward higher-margin fast-moving SKUs.',
        tag: 'Healthy Signal',
      },
      {
        id: 'hl-a2',
        severity: 'info',
        title: 'Upcoming MUDRA EMI Ready',
        message: 'Next ₹12,500 working-capital EMI is well covered by current ₹85,000 cash reserve.',
        action: 'Keep ₹15,000 earmarked before the 5th.',
        tag: 'Obligation',
      },
    ],
    forecastDaily: buildDailyForecast(85000, 11400, 4800, { 5: 12500, 15: 15000, 20: 9000 }),
    forecastWeekly: [
      { week: 'Week 1', inflow: 84200, outflow: 46100, projectedBalance: 123100 },
      { week: 'Week 2', inflow: 84200, outflow: 33600, projectedBalance: 173700 },
      { week: 'Week 3', inflow: 84200, outflow: 57600, projectedBalance: 200300 },
      { week: 'Week 4', inflow: 106800, outflow: 43200, projectedBalance: 263900 },
    ],
  },

  stressed: {
    id: 'stressed',
    sourceFile: 'dataset/stressed_business.csv',
    label: 'Stressed Business (stressed_business.csv)',
    business: {
      id: 'demo-biz-stressed',
      businessName: 'Mehta Footwear & Traders',
      businessType: 'RETAIL',
      city: 'Agra',
      state: 'Uttar Pradesh',
      currency: 'INR',
      cashReserveBalance: 32000,
      monthlyFixedObligations: 65000,
    },
    summary: {
      totalIncome: 118900,
      totalExpenses: 184650,
      totalRepayments: 96000,
      netCashFlow: -161750,
      availableBalance: 32000,
      outstandingCredit: 96000,
      incomeDelta: '33 sample entries • Delayed B2B receipts',
      expenseDelta: '155% expense-to-income pressure',
      netDelta: 'Negative cash flow (-₹1,61,750)',
    },
    weeklyCashFlow: [
      { label: 'Wk 1', income: 25100, expenses: 94900, netCashFlow: -69800 },
      { label: 'Wk 2', income: 30300, expenses: 55000, netCashFlow: -24700 },
      { label: 'Wk 3', income: 27100, expenses: 41750, netCashFlow: -14650 },
      { label: 'Wk 4', income: 36400, expenses: 89000, netCashFlow: -52600 },
    ],
    monthlyCashFlow: [
      { label: 'Jul', income: 162000, expenses: 172000, netCashFlow: -10000 },
      { label: 'Aug', income: 149000, expenses: 188000, netCashFlow: -39000 },
      { label: 'Sep', income: 138000, expenses: 215000, netCashFlow: -77000 },
      { label: 'Oct', income: 129000, expenses: 242000, netCashFlow: -113000 },
      { label: 'Nov', income: 118900, expenses: 280650, netCashFlow: -161750 },
    ],
    health: {
      score: 44,
      riskLevel: 'High Risk',
      status: 'Stressed — Immediate Liquidity Action Needed',
      statusTone: 'rose',
      components: [
        {
          key: 'cashFlowStability',
          name: 'Cash-Flow Stability',
          weight: 30,
          score: 28,
          summary: 'Net cash flow remained negative across all 4 weeks (-₹1,61,750 total).',
          explanation: 'Inflows of ₹1,18,900 cannot currently cover rent, stock COD purchases, and EMIs.',
        },
        {
          key: 'repaymentConsistency',
          name: 'Repayment Consistency',
          weight: 25,
          score: 52,
          summary: 'Multiple overlapping loan EMIs & overdue supplier settlements strain reserves.',
          explanation: 'Repayments occurred, but high clustering and overdraft interest indicate cash stress.',
        },
        {
          key: 'creditExposure',
          name: 'Credit Exposure',
          weight: 20,
          score: 32,
          summary: '₹96,000 in debt/credit repayments equals 80.7% of monthly income.',
          explanation: 'Very high debt-service burden leaves zero margin for unexpected bills.',
        },
        {
          key: 'expenseManagement',
          name: 'Expense Management',
          weight: 15,
          score: 48,
          summary: 'High showroom rent (₹22,000) and cheque-bounce/late fees eroded margins.',
          explanation: 'Fixed overheads and COD restocking exceed current weekday footfall.',
        },
        {
          key: 'transactionRegularity',
          name: 'Transaction Regularity',
          weight: 10,
          score: 68,
          summary: 'Daily sales continue, though B2B dealer settlements arrive 22+ days late.',
          explanation: 'Delayed receivable settlements disrupt working capital replenishment.',
        },
      ],
      positiveIndicators: [
        'Showroom continues generating daily retail walk-in receipts.',
        'Partial B2B settlements are still being recovered from regional dealers.',
      ],
      improvementAreas: [
        'Renegotiate high-cost short-term credit and consolidate ₹96,000 monthly repayment load.',
        'Eliminate ₹1,450 cheque-bounce and ₹5,600 GST late fees via auto-reminders.',
        'Enforce 50% advance payment on overdue sub-dealer B2B invoices.',
      ],
    },
    transactions: [
      { id: 'st-1', transactionDate: '2026-12-03', type: 'REPAYMENT', category: 'Supplier Credit', amount: 12000, description: 'Scheduled supplier credit repayment under cash strain', referenceId: 'ST-20261203-033', status: 'Upcoming Due' },
      { id: 'st-2', transactionDate: '2026-12-02', type: 'INCOME', category: 'Retail Sales', amount: 8100, description: 'Early December weekday retail receipts', referenceId: 'ST-20261202-032', status: 'Completed' },
      { id: 'st-3', transactionDate: '2026-12-01', type: 'EXPENSE', category: 'Shop Rent', amount: 22000, description: 'Next month showroom rent obligation', referenceId: 'ST-20261201-031', status: 'Completed' },
      { id: 'st-4', transactionDate: '2026-11-29', type: 'REPAYMENT', category: 'Upcoming Loan EMI', amount: 18500, description: 'Pre-funded reserve debit for upcoming NBFC EMI cycle', referenceId: 'ST-20261129-029', status: 'Upcoming Due' },
      { id: 'st-5', transactionDate: '2026-11-28', type: 'EXPENSE', category: 'Inventory Purchase', amount: 19800, description: 'Supplier COD purchase due to suspended credit terms', referenceId: 'ST-20261128-028', status: 'Flagged Strain' },
      { id: 'st-6', transactionDate: '2026-11-27', type: 'INCOME', category: 'B2B Delayed Collection', amount: 9500, description: 'Late receivable collected 22 days past invoice due date', referenceId: 'ST-20261127-027', status: 'Delayed (22d)' },
      { id: 'st-7', transactionDate: '2026-11-23', type: 'EXPENSE', category: 'Tax & Compliance', amount: 5600, description: 'Quarterly GST late fee and accounting retainer', referenceId: 'ST-20261123-023', status: 'Flagged Penalty' },
      { id: 'st-8', transactionDate: '2026-11-18', type: 'EXPENSE', category: 'Bank Charges', amount: 1450, description: 'Cheque bounce and minimum balance penalty charges', referenceId: 'ST-20261118-018', status: 'Flagged Penalty' },
      { id: 'st-9', transactionDate: '2026-11-09', type: 'REPAYMENT', category: 'Supplier Credit', amount: 16000, description: 'Overdue trade credit installment to Agra footwear supplier', referenceId: 'ST-20261109-010', status: 'Delayed' },
      { id: 'st-10', transactionDate: '2026-11-04', type: 'REPAYMENT', category: 'Loan EMI', amount: 18500, description: 'NBFC working capital term loan EMI auto-debit', referenceId: 'ST-20261104-005', status: 'Completed' },
    ],
    alerts: [
      {
        id: 'st-a1',
        severity: 'danger',
        title: 'Cash-flow risk identified (Projected Deficit)',
        message: 'Outflows exceed monthly inflows by ₹1,61,750 in the stressed sample ledger; cash reserve drops negative within 7 days.',
        action: 'Test supplier deferral and expense cuts in Scenario Simulator.',
        tag: 'Critical Liquidity',
      },
      {
        id: 'st-a2',
        severity: 'warning',
        title: 'Customer collections are delayed (22 days)',
        message: 'B2B invoice INV-204 arrived in partial delayed chunks, forcing expensive COD inventory purchases.',
        action: 'Pause new credit dispatches to overdue sub-dealers.',
        tag: 'Receivables',
      },
      {
        id: 'st-a3',
        severity: 'warning',
        title: 'Upcoming NBFC & supplier repayments detected',
        message: '₹18,500 NBFC EMI and ₹12,000 supplier repayment overlap against low ₹32,000 cash balance.',
        action: 'Seek short-term moratorium or working-capital restructuring.',
        tag: 'Repayment Pressure',
      },
    ],
    forecastDaily: buildDailyForecast(32000, 3800, 6500, { 4: 18500, 10: 22000, 15: 16000, 24: 18500 }),
    forecastWeekly: [
      { week: 'Week 1', inflow: 31000, outflow: 64000, projectedBalance: -1000 },
      { week: 'Week 2', inflow: 31000, outflow: 67500, projectedBalance: -37500 },
      { week: 'Week 3', inflow: 31000, outflow: 61500, projectedBalance: -68000 },
      { week: 'Week 4', inflow: 39600, outflow: 77000, projectedBalance: -105400 },
    ],
  },

  irregular: {
    id: 'irregular',
    sourceFile: 'dataset/irregular_business.csv',
    label: 'Irregular Business (irregular_business.csv)',
    business: {
      id: 'demo-biz-irregular',
      businessName: 'Kaveri Electronics & Repair',
      businessType: 'SERVICES',
      city: 'Pune',
      state: 'Maharashtra',
      currency: 'INR',
      cashReserveBalance: 48000,
      monthlyFixedObligations: 39500,
    },
    summary: {
      totalIncome: 132300,
      totalExpenses: 213450,
      totalRepayments: 49000,
      netCashFlow: -130150,
      availableBalance: 48000,
      outstandingCredit: 49000,
      incomeDelta: '32 sample entries • Lumpy contract receipts',
      expenseDelta: '2 large spikes + 3 duplicate debits',
      netDelta: 'Erratic outflows (-₹1,30,150)',
    },
    weeklyCashFlow: [
      { label: 'Wk 1', income: 20700, expenses: 40000, netCashFlow: -19300 },
      { label: 'Wk 2', income: 39800, expenses: 26400, netCashFlow: 13400 },
      { label: 'Wk 3', income: 14300, expenses: 84950, netCashFlow: -70650 },
      { label: 'Wk 4', income: 57500, expenses: 111100, netCashFlow: -53600 },
    ],
    monthlyCashFlow: [
      { label: 'Jul', income: 145000, expenses: 121000, netCashFlow: 24000 },
      { label: 'Aug', income: 118000, expenses: 144000, netCashFlow: -26000 },
      { label: 'Sep', income: 164000, expenses: 139000, netCashFlow: 25000 },
      { label: 'Oct', income: 122000, expenses: 158000, netCashFlow: -36000 },
      { label: 'Nov', income: 132300, expenses: 262450, netCashFlow: -130150 },
    ],
    health: {
      score: 51,
      riskLevel: 'Elevated Risk',
      status: 'Irregular — Anomalies & Duplicates Flagged',
      statusTone: 'amber',
      components: [
        {
          key: 'cashFlowStability',
          name: 'Cash-Flow Stability',
          weight: 30,
          score: 42,
          summary: 'Wide weekly swings from +₹13,400 surplus to -₹70,650 deficit.',
          explanation: 'Lumpy B2B wiring contracts combined with unbudgeted equipment repairs destabilize cash.',
        },
        {
          key: 'repaymentConsistency',
          name: 'Repayment Consistency',
          weight: 25,
          score: 64,
          summary: 'Duplicate ₹13,500 supplier settlement transferred within 24 hours.',
          explanation: 'Loan EMIs paid on time, but duplicate vendor credit transfer indicates control gaps.',
        },
        {
          key: 'creditExposure',
          name: 'Credit Exposure',
          weight: 20,
          score: 58,
          summary: '₹49,000 repayments represent 37% of lumpy monthly receipts.',
          explanation: 'Moderate credit line, amplified by duplicate settlement outflow.',
        },
        {
          key: 'expenseManagement',
          name: 'Expense Management',
          weight: 15,
          score: 36,
          summary: '₹68,500 emergency equipment & ₹29,500 ad spend spikes + duplicate debits.',
          explanation: 'Unbudgeted spikes and ₹34,200 in suspected duplicate charges severely hurt expense efficiency.',
        },
        {
          key: 'transactionRegularity',
          name: 'Transaction Regularity',
          weight: 10,
          score: 48,
          summary: '7 erratic transactions clustered on Nov 18 surrounded by multi-day gaps.',
          explanation: 'High single-day petty cash & dispatch bursts indicate unstructured expense tracking.',
        },
      ],
      positiveIndicators: [
        'B2B wiring contracts (₹34,000 & ₹27,500) show strong ticket-size potential.',
        'Core repair services generate steady high-margin fee income.',
      ],
      improvementAreas: [
        'Recover ₹34,200 across 3 suspected duplicate payments (₹14,500 + ₹6,200 + ₹13,500).',
        'Require owner approval for single expenses exceeding ₹15,000.',
        'Replace ad-hoc cash advances on Nov 18-style burst days with weekly petty-cash caps.',
      ],
    },
    transactions: [
      { id: 'ir-1', transactionDate: '2026-12-06', type: 'REPAYMENT', category: 'Loan EMI', amount: 11000, description: 'Monthly micro-enterprise loan EMI debit', referenceId: 'IR-20261206-032', status: 'Completed' },
      { id: 'ir-2', transactionDate: '2026-12-04', type: 'INCOME', category: 'Retail Sales', amount: 19800, description: 'Sudden bulk inverter battery sale', referenceId: 'IR-20261204-030', status: 'Completed' },
      { id: 'ir-3', transactionDate: '2026-11-28', type: 'REPAYMENT', category: 'Supplier Credit', amount: 13500, description: 'Duplicate supplier settlement transferred twice within 24 hours', referenceId: 'IR-20261127-023', status: 'Flagged Duplicate' },
      { id: 'ir-4', transactionDate: '2026-11-27', type: 'REPAYMENT', category: 'Supplier Credit', amount: 13500, description: 'Lumpy overdue settlement to cable distributor', referenceId: 'IR-20261127-023', status: 'Completed' },
      { id: 'ir-5', transactionDate: '2026-11-25', type: 'EXPENSE', category: 'Marketing & Ads', amount: 29500, description: 'Sudden unscheduled festival hoarding and digital ad spend', referenceId: 'IR-20261125-021', status: 'Flagged Spike' },
      { id: 'ir-6', transactionDate: '2026-11-18', type: 'EXPENSE', category: 'Staff Advance', amount: 5000, description: 'Ad-hoc mid-month technician cash advance (7-tx burst day)', referenceId: 'IR-20261118-016', status: 'Frequency Spike' },
      { id: 'ir-7', transactionDate: '2026-11-15', type: 'EXPENSE', category: 'Emergency Equipment', amount: 68500, description: 'Sudden unbudgeted replacement of burnt testing bench and compressor', referenceId: 'IR-20261115-011', status: 'Flagged Spike' },
      { id: 'ir-8', transactionDate: '2026-11-09', type: 'EXPENSE', category: 'Utilities', amount: 6200, description: 'Workshop commercial power bill repeated UPI payment', referenceId: 'IR-20261109-008', status: 'Flagged Duplicate' },
      { id: 'ir-9', transactionDate: '2026-11-02', type: 'EXPENSE', category: 'Inventory Purchase', amount: 14500, description: 'Balaji Wholesale Cables invoice INV-409 duplicate debit', referenceId: 'IR-20261101-002', status: 'Flagged Duplicate' },
      { id: 'ir-10', transactionDate: '2026-11-01', type: 'EXPENSE', category: 'Inventory Purchase', amount: 14500, description: 'Balaji Wholesale Cables invoice INV-409 payment', referenceId: 'IR-20261101-002', status: 'Completed' },
    ],
    alerts: [
      {
        id: 'ir-a1',
        severity: 'danger',
        title: '3 Potential Duplicate Transactions Detected',
        message: 'Matched duplicate debits: ₹14,500 (Balaji Cables), ₹6,200 (Power Bill), and ₹13,500 (Supplier Settlement).',
        action: 'Verify reference IDs IR-20261101-002 & IR-20261127-023 and request refunds.',
        tag: 'Duplicate Alert',
      },
      {
        id: 'ir-a2',
        severity: 'warning',
        title: 'Unusual Expense Spikes Detected',
        message: '₹68,500 emergency equipment purchase and ₹29,500 unscheduled ad spend exceed category baselines by >3x.',
        action: 'Set single-bill approval limit above ₹15,000.',
        tag: 'Expense Spike',
      },
      {
        id: 'ir-a3',
        severity: 'warning',
        title: 'Irregular Transaction Burst (Nov 18)',
        message: '7 transactions occurred on a single day (petty cash, courier bursts, fuel, advance) after multi-day gaps.',
        action: 'Consolidate courier dispatches into scheduled runs.',
        tag: 'Frequency Anomaly',
      },
    ],
    forecastDaily: buildDailyForecast(48000, 4400, 6200, { 5: 11000, 12: 14000, 22: 18000 }),
    forecastWeekly: [
      { week: 'Week 1', inflow: 35200, outflow: 54400, projectedBalance: 28800 },
      { week: 'Week 2', inflow: 35200, outflow: 57400, projectedBalance: 6600 },
      { week: 'Week 3', inflow: 35200, outflow: 43400, projectedBalance: -1600 },
      { week: 'Week 4', inflow: 44000, outflow: 67600, projectedBalance: -25200 },
    ],
  },
};

export const DEMO_SUMMARY = SAMPLE_DATASET_PROFILES.healthy.summary;
export const DEMO_CASHFLOW_WEEKLY = SAMPLE_DATASET_PROFILES.healthy.weeklyCashFlow;
export const DEMO_CASHFLOW_MONTHLY = SAMPLE_DATASET_PROFILES.healthy.monthlyCashFlow;
export const DEMO_HEALTH_PROFILE = SAMPLE_DATASET_PROFILES.healthy.health;
export const DEMO_TRANSACTIONS = SAMPLE_DATASET_PROFILES.healthy.transactions;
export const DEMO_ALERTS = SAMPLE_DATASET_PROFILES.healthy.alerts;
export const DEMO_FORECAST_DAILY = SAMPLE_DATASET_PROFILES.healthy.forecastDaily;
export const DEMO_FORECAST_WEEKLY = SAMPLE_DATASET_PROFILES.healthy.forecastWeekly;

export const COPILOT_SUGGESTED_QUESTIONS = [
  'How is my business performing?',
  'Why is my cash flow decreasing?',
  'How can I reduce expenses?',
  'What should I do about delayed customer payments?',
];

export function generateMockCopilotReply(question, profile = SAMPLE_DATASET_PROFILES.healthy) {
  const q = question.toLowerCase();
  const bizName = profile.business.businessName;
  const fhi = profile.health.score;
  const inc = profile.summary.totalIncome.toLocaleString('en-IN');
  const exp = profile.summary.totalExpenses.toLocaleString('en-IN');
  const net = profile.summary.netCashFlow.toLocaleString('en-IN');

  if (q.includes('performing') || q.includes('how is my business')) {
    return `Prototype Insight (${profile.sourceFile}): ${bizName} recorded ₹${inc} in sample income against ₹${exp} in operating expenses (Net Cash Flow: ₹${net}). Your illustrative Financial Health Index is ${fhi}/100 (${profile.health.riskLevel}). ${profile.health.improvementAreas[0]}`;
  }

  if (q.includes('decreasing') || q.includes('dip') || q.includes('cash flow')) {
    return `Prototype Insight (${profile.sourceFile}): ${profile.alerts[0]?.message || 'Outflow timing and delayed B2B receivables create temporary cash dips.'} Recommended next step: ${profile.alerts[0]?.action || 'Review upcoming obligations in the Forecast tab.'}`;
  }

  if (q.includes('reduce expenses') || q.includes('expenses') || q.includes('cost')) {
    return `Prototype Insight (${profile.sourceFile}): Focus on ${profile.health.improvementAreas.join(' ')}`;
  }

  if (q.includes('delayed') || q.includes('customer') || q.includes('collection')) {
    return `Prototype Insight (${profile.sourceFile}): Send automated UPI collect links 48 hours before invoice due dates, require 50% advance on overdue B2B accounts, and simulate collection delays in the Scenario Simulator to see exact cash-buffer impact.`;
  }

  return `Prototype Copilot Response (Mock Mode — No Live AI API Connected): Analyzing ${bizName} (${profile.sourceFile}) with FHI ${fhi}/100 (${profile.health.riskLevel}) and Net Cash Flow ₹${net}. Ask about performance, cash flow, expenses, or delayed collections for tailored sample guidance.`;
}
