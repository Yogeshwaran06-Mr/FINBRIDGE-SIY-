# FinBridge SIY – System Architecture & Frontend Design Specification

## 1. Architectural Overview

FinBridge SIY follows a decoupled three-tier client–server architecture designed as a responsive **Progressive Web App (PWA)** backed by a RESTful Node.js/Express API and MongoDB persistence. All financial intelligence computations run deterministically on the backend so that dashboards, alerts, and copilot explanations share a single source of truth.

```mermaid
flowchart LR
    subgraph Client ["Frontend (React + Vite PWA)"]
        UI["Pages & Recharts Visuals"]
        API_Client["Axios HTTP Client (JWT)"]
        SW["PWA Manifest & Service Worker"]
    end

    subgraph Server ["Backend (Node.js + Express REST API)"]
        Auth["Auth Middleware (JWT + bcryptjs)"]
        Routes["REST Route Controllers"]
        CSV["CSV Parser & Validator"]
        Engine["Financial Intelligence Engine\n(FHI, Anomalies, Forecast, Simulator)"]
        Copilot["AI Financial Copilot Layer"]
    end

    subgraph DB ["Database (MongoDB + Mongoose)"]
        ColUsers[("Users")]
        ColBiz[("Businesses")]
        ColTx[("Transactions")]
        ColFP[("FinancialProfiles")]
        ColFc[("Forecasts")]
        ColAl[("Alerts")]
    end

    UI --> API_Client
    API_Client -->|HTTPS / JSON + Bearer JWT| Auth
    Auth --> Routes
    Routes --> CSV
    Routes --> Engine
    Routes --> Copilot
    CSV --> ColTx
    Engine --> ColTx
    Engine --> ColFP
    Engine --> ColFc
    Engine --> ColAl
    Routes --> ColUsers
    Routes --> ColBiz
```

---

## 2. Technology Stack

| Layer | Technologies | Responsibility |
| :--- | :--- | :--- |
| **Frontend** | React.js, Vite, Tailwind CSS, Axios, React Router, Recharts, Lucide React | Responsive fintech SPA/PWA, interactive charts, CSV upload UI, scenario controls |
| **Backend** | Node.js, Express.js, REST APIs, CSV Parser | Authentication, business scoping, CSV ingestion, analytics & simulation endpoints |
| **Database** | MongoDB, Mongoose | Schema validation, multi-business data modeling, indexed transaction queries |
| **Security & Auth** | JWT (`jsonwebtoken`), `bcryptjs` | Password hashing, stateless bearer token auth, per-business ownership checks |
| **Tooling & Delivery** | GitHub, Responsive PWA Architecture | Version control, installable mobile/desktop web experience |

---

## 3. Repository & Module Structure

> [!NOTE]
> **Day 1 Status**: Documentation, database design, API contracts, and synthetic CSV datasets are defined on Day 1. The `client/` and `server/` implementations will be scaffolded and built starting on Day 2.

Planned workspace layout:

```text
finbridge-siy/
├── client/                     # React + Vite + Tailwind CSS PWA frontend (Planned Day 2+)
│   ├── public/                 # PWA manifest, icons, service worker assets
│   └── src/
│       ├── api/                # Axios instance & endpoint wrappers
│       ├── components/         # Reusable UI cards, charts, layout shells
│       ├── context/            # Auth & active-business context providers
│       ├── pages/              # 9 core application pages
│       └── utils/              # INR currency formatters & date helpers
├── server/                     # Node.js + Express REST backend (Planned Day 2+)
│   └── src/
│       ├── config/             # DB connection & environment loader
│       ├── middleware/         # JWT auth, business ownership guard, error handler
│       ├── models/             # Mongoose schemas (6 collections)
│       ├── routes/             # /api/auth, /api/business, /api/transactions, /api/analytics
│       ├── services/           # CSV parser, FHI scorer, anomaly detector, forecaster, simulator
│       └── utils/              # Statistical helpers & validation utilities
├── dataset/                    # Synthetic MSME transaction datasets (Implemented Day 1)
├── docs/                       # Technical & planning documentation (Implemented Day 1)
├── README.md
└── .gitignore
```

---

## 4. Security & Multi-Tenancy Principles

1. **Password Security**: User passwords hashed with `bcryptjs` (salt rounds >= 10) before persistence; hashes are never returned in API responses.
2. **Stateless Authentication**: `POST /api/auth/login` issues signed JWT tokens (`HS256`) containing `userId`.
3. **Business Ownership Enforcement**: One user can own multiple businesses. Every business-scoped endpoint (`transactions`, `analytics/*`) verifies that `business.ownerId === req.user.userId` before reading or mutating records.
4. **Input & CSV Validation**: Uploaded CSV rows are validated for date format, allowed transaction types (`INCOME`, `EXPENSE`, `REPAYMENT`), positive numeric amounts, and non-empty categories before database insertion.
5. **Secret Hygiene**: Database URIs and `JWT_SECRET` live strictly in `.env` files excluded by `.gitignore`.

---

## 5. Frontend Page Plan & UI Design Specification

### 5.1 Visual Design System

FinBridge SIY uses a modern, high-contrast dark fintech theme optimized for readability on both desktop monitors and budget Android smartphones used by MSME owners.

| Token / Element | Specification |
| :--- | :--- |
| **Primary Background** | Deep Dark Navy (`#060B19` / `#0A1128`) |
| **Elevated Card / Surface** | Slate Navy (`#0F172A` / `#131C31`) with subtle `1px` border (`#1E293B`) |
| **Primary Accent** | Electric Blue (`#2563EB` / `#3B82F6`) for CTAs, active nav, primary chart series |
| **Highlight Accent** | Cyan (`#06B6D4` / `#22D3EE`) for KPI highlights, FHI gauge glow, forecast bands |
| **Semantic Status Colors** | Healthy: Emerald (`#10B981`), Watch: Amber (`#F59E0B`), Stressed/Alert: Rose (`#F43F5E`) |
| **Typography** | Inter / Plus Jakarta Sans for UI; tabular numerals (`tabular-nums`) for INR figures |
| **Responsive Layout** | Desktop: Fixed left sidebar (`240px`) + top business switcher bar; Mobile (`<768px`): Collapsible drawer + bottom 5-tab navigation bar |
| **PWA Capabilities** | Installable web manifest, standalone display mode, offline shell caching for last-viewed summary |

### 5.2 Planned React Pages (9 Pages)

| # | Page & Route | Purpose | Key UI Components & Visualizations |
| :--- | :--- | :--- | :--- |
| 1 | **Login** (`/login`) | Authenticate existing MSME owners | Email/password form, inline validation, JWT session persistence, link to `/register` |
| 2 | **Register** (`/register`) | Onboard new MSME user account | Full name, email, phone, password strength indicator, redirects to business setup/dashboard |
| 3 | **Dashboard** (`/dashboard`) | Executive snapshot of active business | Active business switcher, 4 KPI cards (Income, Expenses, Net Cash Flow, FHI Badge), Recharts 30-day cash-flow area chart, top 3 unread risk alerts, quick CSV upload CTA |
| 4 | **Transactions** (`/transactions`) | Inspect ledger & upload synthetic CSVs | CSV drag-and-drop uploader with column preview, search & filter (type, category, date range, anomaly-only toggle), paginated INR ledger table with anomaly badges |
| 5 | **Forecast** (`/forecast`) | 30-day liquidity & cash runway outlook | Recharts composed line + confidence-band area chart (expected inflow vs. outflow & projected balance), minimum projected balance callout, upcoming repayment timeline |
| 6 | **Financial Health** (`/health`) | Explainable FHI breakdown | Radial gauge (0–100 score + risk band), Recharts horizontal bar/radar chart of the 5 weighted pillars (30/25/20/15/10), formula transparency drawer, rule-level drivers |
| 7 | **AI Financial Copilot** (`/copilot`) | Actionable natural-language guidance | Context-aware insight cards derived from FHI & alerts, structured Q&A prompt chips (e.g., *"Why did my score drop?"*, *"How can I avoid next week's cash dip?"*), prioritized action checklist |
| 8 | **Scenario Simulator** (`/simulator`) | Interactive "what-if" financial planning | Sliders for revenue change (`-30%` to `+30%`), expense cut (`0%` to `30%`), receivable delay (days), and optional new EMI; live Recharts before-vs-after forecast curve & projected FHI delta |
| 9 | **Settings** (`/settings`) | Manage profile, businesses & preferences | Multi-business manager (create/switch MSME profiles), fixed monthly obligations & cash reserve inputs, PWA install prompt, sign-out |

---

## 6. Feature Status Matrix (Day 1 vs. Upcoming Days)

| Capability | Day 1 Status | Target Implementation |
| :--- | :--- | :--- |
| System Architecture & UI Plan | Documented | Day 1 (Complete) |
| MongoDB Schema Design (6 Collections) | Documented | Day 2 (Mongoose models) |
| REST API Contracts (11 Endpoints) | Documented | Day 2–3 (Express routes) |
| Synthetic MSME CSV Datasets (3 files) | Implemented | Day 1 (Complete) |
| FHI Scoring, Anomaly & Forecast Engine | Documented | Day 3 (Backend services) |
| 9-Page React PWA Frontend | Planned | Day 4 (React + Recharts) |
