# FinBridge SIY

**AI-Powered Predictive Financial Intelligence and Credit Readiness Platform for MSMEs**

---

## 1. Project Introduction

**FinBridge SIY** is a national-level hackathon project built to empower Micro, Small, and Medium Enterprises (MSMEs), shopkeepers, and local retailers with clear, predictive financial intelligence. Using synthetic transaction ledgers (CSV) in the prototype, FinBridge SIY computes an explainable **Financial Health Index (FHI)**, forecasts 30-day cash flows, detects financial anomalies early, and enables interactive "what-if" scenario planning.

> [!NOTE]
> **Hackathon Prototype Disclaimer**: FinBridge SIY currently operates exclusively on synthetic INR transaction datasets for demonstration and testing. It does **not** connect to live banking APIs, does **not** claim RBI approval or licensed Account Aggregator (AA) status, and its Financial Health Index is an operational diagnostic indicator—not an official credit bureau score.

---

## 2. Problem Statement

Small business owners and shopkeepers across India generate daily sales, UPI settlements, supplier payments, and loan repayments, yet they commonly struggle with:
- **Fragmented visibility** into net operating cash flow after expenses and debt obligations.
- **Reactive liquidity management**, discovering cash crunches only when rent, supplier bills, or EMIs fall due.
- **Unnoticed financial leakage** such as duplicate vendor charges, sudden expense spikes, and erratic cash withdrawals.
- **Opaque credit readiness**, making it hard to understand or improve financial stability before applying for working capital.

See [docs/problem-statement.md](docs/problem-statement.md) for the full problem analysis.

---

## 3. Proposed Solution

FinBridge SIY converts raw CSV transaction ledgers into an intuitive, dark-themed fintech command center featuring:
1. **Cash Flow Analytics**: Automated INR income, expense, repayment, burn-rate, and cash runway summaries.
2. **Explainable Financial Health Index (FHI)**: Transparent 0–100 composite score across five weighted pillars:
   - Cash-Flow Stability (`30%`)
   - Repayment Consistency (`25%`)
   - Credit Exposure (`20%`)
   - Expense Management (`15%`)
   - Transaction Regularity (`10%`)
3. **30-Day Predictive Cash Flow Forecast**: Statistical baseline projections with 80% confidence intervals and cash-crunch warnings.
4. **Rule-Based Anomaly & Risk Alerts**: Automatic flagging of unusual expense spikes, duplicate transactions, and frequency anomalies.
5. **AI Financial Copilot**: Plain-language diagnostic explanations and actionable recommendations grounded in FHI metrics and alerts.
6. **Interactive Scenario Simulator**: Real-time "what-if" modeling for revenue changes, expense cuts, receivable delays, and new loan EMIs.

---

## 4. Key Features

- **Multi-Business Ownership**: One MSME owner can manage multiple business profiles under a single account.
- **CSV Ledger Ingestion**: Clean upload pipeline supporting `transactionDate,type,category,amount,description,referenceId`.
- **9-Page Responsive PWA UI**: Designed with a modern dark navy, electric blue, and cyan fintech theme for desktop and mobile.
- **Three Built-In Synthetic MSME Profiles**:
  - `healthy_business.csv` – Stable kirana/retail operations with steady inflows and controlled costs.
  - `stressed_business.csv` – Delayed collections, high fixed costs, and heavy debt-service pressure.
  - `irregular_business.csv` – Sudden expense spikes, duplicate payments, and erratic transaction bursts.

---

## 5. Technology Stack

- **Frontend**: React.js, Vite, Tailwind CSS, Axios, React Router, Recharts, Lucide React, Responsive PWA Architecture
- **Backend**: Node.js, Express.js, REST APIs, CSV Parser
- **Database**: MongoDB, Mongoose
- **Authentication**: JWT (`jsonwebtoken`), `bcryptjs`
- **Version Control**: Git & GitHub

---

## 6. Project Architecture

FinBridge SIY uses a decoupled 3-tier architecture:
1. **React PWA Frontend (`client/`)**: Renders interactive Recharts dashboards, CSV uploads, Copilot guidance, and Scenario Simulator controls.
2. **Express REST Backend (`server/`)**: Handles JWT authentication, business ownership validation, CSV parsing, and deterministic financial analytics.
3. **MongoDB (`6 Collections`)**: Stores `Users`, `Businesses`, `Transactions`, `FinancialProfiles`, `Forecasts`, and `Alerts`.

Detailed technical specifications:
- [System Architecture & Frontend Page Plan](docs/architecture.md)
- [Database Schema Design](docs/database-schema.md)
- [Financial Intelligence Engine](docs/financial-engine.md)
- [REST API Contracts (Planned)](docs/api-documentation.md)

---

## 7. Folder Structure

```text
finbridge-siy/
├── client/                         # React + Vite + Tailwind PWA frontend (to be scaffolded Day 2/4)
├── server/                         # Node.js + Express REST API backend (to be scaffolded Day 2)
├── dataset/                        # Synthetic INR MSME transaction datasets
│   ├── healthy_business.csv
│   ├── stressed_business.csv
│   └── irregular_business.csv
├── docs/                           # Technical & planning documentation
│   ├── problem-statement.md
│   ├── architecture.md
│   ├── database-schema.md
│   ├── api-documentation.md
│   ├── financial-engine.md
│   └── implementation-roadmap.md
├── README.md
└── .gitignore
```

---

## 8. Installation & Setup Instructions

> [!IMPORTANT]
> **Current Status (Day 1 Foundation)**: The documentation, schemas, API contracts, and synthetic datasets are ready. The `client/` and `server/` applications will be initialized on Day 2–4.

### Prerequisites
- Node.js (v18+ LTS) and npm
- MongoDB (local instance or MongoDB Atlas connection string)
- Git

### Planned Setup Workflow (Once `server/` and `client/` are scaffolded on Day 2+)

1. **Clone the repository**
   ```bash
   git clone <your-github-repo-url>
   cd finbridge-siy
   ```

2. **Backend Setup (`server/`)**
   ```bash
   cd server
   npm install
   # Create a local .env file (never commit .env to Git):
   # PORT=5000
   # MONGODB_URI=mongodb://localhost:27017/finbridge_siy
   # JWT_SECRET=replace_with_a_secure_random_secret
   npm run dev
   ```

3. **Frontend Setup (`client/`)**
   ```bash
   cd client
   npm install
   # Create a local .env file if overriding API base URL:
   # VITE_API_BASE_URL=http://localhost:5000/api
   npm run dev
   ```

4. **Test with Synthetic Datasets**
   - Upload files from `dataset/` (`healthy_business.csv`, `stressed_business.csv`, `irregular_business.csv`) via the planned **Transactions** page once the app is running.

---

## 9. Development Roadmap

- **Day 1 (Completed)**: Repository inspection, architecture, 6-collection DB design, 11 REST API contracts, FHI & forecasting formulas, 9-page UI spec, 3 synthetic MSME CSV datasets.
- **Day 2 (Next)**: Backend Express setup, Mongoose models, JWT/bcryptjs auth, business ownership middleware, CSV upload parser.
- **Day 3**: Financial Intelligence Engine (FHI scoring, anomaly detection, 30-day forecast, scenario simulator, copilot logic).
- **Day 4**: React + Vite + Tailwind PWA frontend, 9 pages, Recharts visualizations.
- **Day 5**: End-to-end integration testing across all 3 synthetic MSME profiles and hackathon demo preparation.

See [docs/implementation-roadmap.md](docs/implementation-roadmap.md) for details.

---

## 10. Team Contribution

| Member / Role | Primary Responsibilities |
| :--- | :--- |
| **Tech Lead & FinTech Architect** | System architecture, Financial Health Index (FHI) modeling, forecasting & anomaly logic, API contracts |
| **Backend Engineer** | Node.js/Express REST APIs, MongoDB/Mongoose schemas, JWT/bcryptjs auth, CSV ingestion pipeline |
| **Frontend & PWA Engineer** | React.js + Vite + Tailwind dark fintech UI, Recharts dashboards, Scenario Simulator, PWA setup |
| **Data & QA Engineer** | Synthetic MSME dataset curation, validation testing, Copilot prompt/insight tuning, pitch deck |
