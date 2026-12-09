# FinBridge SIY – Financial Intelligence Engine Specification

> [!WARNING]
> **Important Disclaimer**
> The **Financial Health Index (FHI)** is an explainable, rule-based and statistical operational health metric designed for this hackathon prototype. It is **not** an official credit score, lending decision, or regulated credit bureau rating.

---

## 1. Core Cash-Flow Calculations

Given a business's transaction ledger over an analysis window of $D$ days (default: last 30–60 days of recorded activity):

- **Total Income ($I$)**: Sum of all transactions with `type = 'INCOME'`.
- **Total Operating Expenses ($E$)**: Sum of all transactions with `type = 'EXPENSE'`.
- **Total Debt / Credit Repayments ($R$)**: Sum of all transactions with `type = 'REPAYMENT'`.
- **Total Outflows ($O$)**: $O = E + R$.
- **Net Cash Flow ($NCF$)**:
  $$NCF = I - (E + R)$$
- **Daily Burn Rate ($B_{daily}$)**:
  $$B_{daily} = \frac{E + R}{D}$$
- **Estimated Cash Runway ($Runway$)**:
  - Let $C_0$ be the business's `cashReserveBalance` (or latest inferred closing balance) and $NetBurn = \max(0, B_{daily} - \frac{I}{D})$.
  - If inflows exceed outflows ($NetBurn = 0$), runway is healthy (capped at `365+` days for display).
  - Otherwise, $Runway = \lfloor \frac{C_0}{NetBurn} \rfloor$ days.

---

## 2. Financial Health Index (FHI) Model

The FHI aggregates five normalized components (each scaled from **0 to 100**) into a single transparent index:

$$\text{FHI} = (S_{\text{cfs}} \times 0.30) + (S_{\text{rc}} \times 0.25) + (S_{\text{ce}} \times 0.20) + (S_{\text{em}} \times 0.15) + (S_{\text{tr}} \times 0.10)$$

| Component | Weight | What It Measures |
| :--- | :---: | :--- |
| **1. Cash-Flow Stability ($S_{\text{cfs}}$)** | **30%** | Consistency of weekly net cash flows and ratio of cash-positive weeks |
| **2. Repayment Consistency ($S_{\text{rc}}$)** | **25%** | Timely, regular servicing of credit/supplier repayments without cash-buffer stress |
| **3. Credit Exposure ($S_{\text{ce}}$)** | **20%** | Debt repayment burden relative to operating income and net operating cash |
| **4. Expense Management ($S_{\text{em}}$)** | **15%** | Expense-to-income efficiency and absence of unexplained expense spikes |
| **5. Transaction Regularity ($S_{\text{tr}}$)** | **10%** | Predictable business cadence without abnormal gaps or erratic bursts |

### 2.1 Component Normalization Formulas (0–100)

#### 1. Cash-Flow Stability ($S_{\text{cfs}}$ — 30%)
Group transactions into weekly buckets $w = 1 \dots W$ with weekly net cash flow $NCF_w$:
- **Positive Week Ratio ($P_+$)**: Fraction of weeks where $NCF_w > 0$.
- **Weekly Cash-Flow Volatility ($CV_{cf}$)**:
  $$CV_{cf} = \frac{\sigma(NCF_w)}{|\mu(NCF_w)| + \epsilon}$$
  (clamped to $[0, 2.0]$).
- **Score**:
  $$S_{\text{cfs}} = \text{clamp}\Big(60 \times P_+ + 40 \times \Big(1 - \frac{\min(CV_{cf}, 2.0)}{2.0}\Big),\, 0,\, 100\Big)$$

#### 2. Repayment Consistency ($S_{\text{rc}}$ — 25%)
Evaluates whether scheduled `REPAYMENT` obligations are covered smoothly by available cash inflows:
- **Repayment Coverage Buffer ($RCB$)**: Ratio of weeks/periods with `REPAYMENT` where cumulative cash balance remains positive after repayment.
- **Cadence Penalty ($P_{cluster}$)**: Penalizes clustered/irregular late repayments (e.g., multiple repayments bunched within 3 days after an empty gap) or missed expected cycles.
- **Score**:
  - If `REPAYMENT` count $= 0$ and `activeLoanCount` $= 0$: baseline `85` (debt-free neutral-positive, avoiding false perfection if credit history is absent).
  - Otherwise:
    $$S_{\text{rc}} = \text{clamp}\big(100 \times RCB - P_{cluster},\, 0,\, 100\big)$$

#### 3. Credit Exposure ($S_{\text{ce}}$ — 20%)
Measures how heavy debt repayments are compared to revenue and operating surplus:
- **Repayment-to-Income Ratio ($RIR$)**: $RIR = \frac{R}{\max(I, 1)}$.
- **Debt Service Coverage Ratio ($DSCR$)**: $DSCR = \frac{\max(I - E, 0)}{\max(R, 1)}$.
- **Score**:
  - If $R = 0$: `90` (minimal debt burden).
  - Otherwise:
    - Base from $RIR$: `100` when $RIR \le 0.10$, linearly decreasing to `0` when $RIR \ge 0.50$.
    - Adjusted by $DSCR$ bonus/penalty ($DSCR \ge 1.5$ adds up to `+10`; $DSCR < 1.0$ subtracts `20`).
    $$S_{\text{ce}} = \text{clamp}(\text{Base}_{RIR} + \text{Adj}_{DSCR},\, 0,\, 100)$$

#### 4. Expense Management ($S_{\text{em}}$ — 15%)
Evaluates cost discipline relative to revenue and anomaly frequency:
- **Expense-to-Income Ratio ($EIR$)**: $EIR = \frac{E}{\max(I, 1)}$.
- **Base Efficiency Score**: `100` if $EIR \le 0.60$, scaling linearly down to `0` at $EIR \ge 1.15$.
- **Spike Penalty**: Subtract `8` points per flagged `UNUSUAL_EXPENSE` or `DUPLICATE_TX` (capped at `35` penalty points).
- **Score**:
  $$S_{\text{em}} = \text{clamp}(\text{Base}_{EIR} - \text{SpikePenalty},\, 0,\, 100)$$

#### 5. Transaction Regularity ($S_{\text{tr}}$ — 10%)
Measures operational consistency across active days:
- **Active Day Ratio ($ADR$)**: $\frac{\text{Days with} \ge 1 \text{ transaction}}{\text{Total days in window}}$.
- **Daily Count Volatility Penalty ($P_{freq}$)**: Penalizes days flagged with `FREQUENCY_SPIKE` (`5` points each, up to `30`).
- **Score**:
  $$S_{\text{tr}} = \text{clamp}\big((100 \times \min(ADR / 0.70,\, 1)) - P_{freq},\, 0,\, 100\big)$$

### 2.2 FHI Risk Bands

| Score Range | Risk Band | Operational Meaning |
| :---: | :--- | :--- |
| **80 – 100** | `HEALTHY` | Stable surplus cash flow, low credit pressure, disciplined expenses |
| **60 – 79** | `MODERATE` | Viable operations with minor volatility or localized cost/collection gaps |
| **40 – 59** | `STRESSED` | Thin or negative cash buffer, rising repayment pressure, delayed inflows |
| **0 – 39** | `CRITICAL` | Severe liquidity deficit, frequent anomalies, high risk of payment default |

---

## 3. Rule-Based & Statistical Anomaly Detection

### 3.1 Unusual Expense Detection (`UNUSUAL_EXPENSE`)
1. Group historical `EXPENSE` transactions by `category` (or across all expenses if category sample size $< 5$).
2. Compute category median $M_c$ and robust spread (or mean $\mu_c$ and standard deviation $\sigma_c$).
3. Flag transaction $x$ if:
   - $x.\text{amount} > \mu_c + 2.0 \times \sigma_c$ **and** $x.\text{amount} > 1.5 \times M_c$, **OR**
   - A single non-inventory/non-rent expense exceeds `25%` of the business's trailing 30-day average weekly income.

### 3.2 Duplicate Transaction Detection (`DUPLICATE_TRANSACTION`)
A transaction $t_2$ is flagged as a potential duplicate of an earlier transaction $t_1$ if:
1. **Exact Reference Match**: `t1.referenceId === t2.referenceId` within the same business (for non-empty reference IDs), **OR**
2. **Near-Duplicate Heuristic**:
   - `t1.type === t2.type`
   - `Math.abs(t1.amount - t2.amount) <= 0.01` (exact amount match)
   - `normalize(t1.category) === normalize(t2.category)`
   - `|t2.transactionDate - t1.transactionDate| <= 48 hours` (2 days)
   - Token similarity (Jaccard similarity $\ge 0.6$) on `description`.

### 3.3 Unusual Transaction Frequency Detection (`IRREGULAR_ACTIVITY` / `FREQUENCY_SPIKE`)
1. Aggregate daily transaction counts $N_d$ across the active ledger period.
2. Compute rolling mean $\mu_N$ and standard deviation $\sigma_N$.
3. Flag any day $d$ where:
   $$N_d > \max(\mu_N + 2.0 \times \sigma_N,\; 2 \times \mu_N)$$
   or where a cluster of rapid small outflows occurs in a single day outside normal operating patterns.

---

## 4. 30-Day Cash Flow Forecasting Method

FinBridge SIY uses an explainable **Day-of-Week Baseline + Exponential Moving Average (EMA)** model over a 30-day forward horizon ($t = 1 \dots 30$):

1. **Historical Decomposition**:
   - Separate daily inflows $I_d$ and daily operating outflows $E_d$ over the trailing 30–60 days.
   - Compute an Exponential Moving Average ($\alpha = 0.25$) for recent momentum, blended with day-of-week seasonal multipliers (e.g., higher weekend retail footfall for kirana stores).
2. **Recurring Repayment Overlay**:
   - Scheduled `REPAYMENT` obligations detected in prior 30-day cycles (e.g., monthly Loan EMI on the 5th or 10th) are placed explicitly on their projected due dates rather than smeared across all 30 days.
3. **Daily Balance Projection**:
   $$\hat{B}_t = \hat{B}_{t-1} + \hat{I}_t - (\hat{E}_t + \hat{R}_t)$$
   starting from $\hat{B}_0 = \text{cashReserveBalance}$.
4. **Uncertainty / Confidence Band (80% interval)**:
   - Using historical daily net-flow standard deviation $\sigma_{net}$, compute expanding horizon uncertainty:
     $$\text{Upper}_t = \hat{B}_t + 1.28 \cdot \sigma_{net} \sqrt{t}, \qquad \text{Lower}_t = \hat{B}_t - 1.28 \cdot \sigma_{net} \sqrt{t}$$
5. **Cash Crunch Trigger**:
   - If $\min_{t \in [1..30]} \hat{B}_t < 0$ (or drops below a 3-day operating expense buffer), the engine creates a `CASH_CRUNCH_WARNING` alert specifying the earliest projected deficit date.

---

## 5. Scenario Simulation Engine

The `POST /api/analytics/simulate` endpoint takes user-controlled parameters and re-runs the 30-day projection and FHI estimation without mutating stored database records:

- `incomeChangePercent` (e.g., `-15` for a 15% sales dip or `+10` for festive season uplift)
- `expenseChangePercent` (e.g., `-12` for cutting discretionary expenses)
- `receivableDelayDays` (shifts expected inflows forward by $k$ days)
- `additionalMonthlyEmi` (adds a hypothetical monthly loan repayment in INR)

The engine returns baseline vs. simulated `dailyProjections`, `projectedMinBalance`, `projectedEndBalance`, and `simulatedFhiScore` so the MSME owner can evaluate trade-offs visually before committing to credit or operational changes.
