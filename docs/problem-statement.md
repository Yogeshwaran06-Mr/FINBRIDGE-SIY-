# FinBridge SIY – Problem Statement & Project Vision

## 1. Executive Summary

**FinBridge SIY** is an AI-powered predictive financial intelligence and credit readiness prototype built for Micro, Small, and Medium Enterprises (MSMEs), small shopkeepers, and local retailers across India. While millions of small businesses generate daily digital and cash transactions, they lack accessible tools to interpret cash-flow patterns, detect financial leakage early, anticipate short-term liquidity shortfalls, and communicate their financial health clearly when seeking formal working capital.

FinBridge SIY transforms raw transaction ledgers (uploaded via CSV in the hackathon prototype) into an explainable **Financial Health Index (FHI)**, 30-day cash-flow projections, rule-based risk alerts, scenario simulations, and actionable plain-language recommendations.

---

## 2. Target Users

FinBridge SIY is designed specifically for non-finance-expert operators running high-frequency, margin-sensitive businesses:

1. **Retail Shopkeepers & Kirana Store Owners**
   - High daily transaction volume, thin margins, frequent supplier restocking, and seasonal demand fluctuations.
2. **Wholesalers & Local Traders / Distributors**
   - Credit-based B2B sales (receivables), delayed buyer settlements, and lumpy inventory purchases.
3. **Micro-Manufacturers & Service Workshops**
   - Recurring utility/wage obligations, raw material price spikes, and scheduled equipment or working-capital loan repayments.

---

## 3. Core Problems Faced by MSMEs

| Problem Area | Real-World Impact on MSMEs |
| :--- | :--- |
| **Fragmented Cash Visibility** | Business owners track revenue mentally or in disconnected registers/UPI apps without knowing true net operating cash flow after expenses and debt repayments. |
| **Reactive Liquidity Management** | Cash crunches are discovered only when supplier bills, rent, or EMIs bounce—leaving no time to adjust purchasing or collections. |
| **Hidden Leakage & Anomalies** | Duplicate vendor payments, sudden utility/logistics spikes, or irregular withdrawals erode working capital unnoticed. |
| **Opaque Credit Readiness** | Small businesses struggle to explain their financial stability to lenders or assess whether taking an additional loan is sustainable. |
| **Lack of Forward Planning** | Owners cannot easily simulate "what-if" scenarios such as a 15-day receivable delay, a 10% supplier cost hike, or a new EMI obligation. |

---

## 4. Proposed Solution & Core Capabilities

FinBridge SIY addresses these gaps through seven core capabilities:

1. **Financial Position Overview**: Unified summary of total inflows, outflows, repayments, net cash flow, and estimated cash runway in INR.
2. **Income & Expense Analysis**: Category-level breakdown across sales, supplier inventory, rent, utilities, salaries, and loan repayments.
3. **30-Day Cash Flow Forecasting**: Statistical baseline projection with upper and lower confidence bounds to highlight upcoming deficit windows.
4. **Risk & Anomaly Detection**: Transparent rule-based and statistical alerts for unusual expense spikes, duplicate transactions, repayment pressure, and irregular activity.
5. **Explainable Financial Health Index (FHI)**: A weighted 0–100 composite score across five transparent pillars (Cash-Flow Stability, Repayment Consistency, Credit Exposure, Expense Management, and Transaction Regularity).
6. **AI-Powered Financial Copilot**: Context-aware plain-language explanations of what is driving the FHI score and concrete corrective steps.
7. **Interactive Scenario Simulator**: "What-if" engine allowing MSME owners to test revenue dips, cost reductions, or new credit obligations before making business decisions.

---

## 5. Prototype Scope & Important Disclaimers

> [!IMPORTANT]
> **Hackathon Prototype Boundaries**
> - FinBridge SIY uses **synthetic CSV transaction datasets** representing healthy, stressed, and irregular MSME profiles for demonstration and testing.
> - **No real customer, bank, or UPI data** is collected or stored.
> - FinBridge SIY does **not** connect to live banking APIs and does **not** claim RBI approval or licensed Account Aggregator (AA) status.
> - The **Financial Health Index (FHI)** is an educational and operational diagnostic indicator—it is **not** an official credit bureau score (e.g., CIBIL/Experian/Equifax) or a regulated underwriting decision.
