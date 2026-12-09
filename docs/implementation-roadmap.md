# FinBridge SIY – Implementation Roadmap

## 1. Phase Overview

This roadmap tracks the phased build-out of **FinBridge SIY** from Day 1 planning through hackathon demo readiness.

| Phase | Focus Area | Status |
| :--- | :--- | :--- |
| **Day 1** | Repository inspection, architecture, DB schema, API contracts, FHI specification, synthetic datasets, UI plan | **Completed** |
| **Day 2** | Backend Express + MongoDB scaffolding, Mongoose models, JWT/bcryptjs auth, business CRUD, CSV parser upload | **Planned** |
| **Day 3** | Financial Intelligence Engine (FHI scoring, anomaly detection, 30-day forecasting, scenario simulator) | **Planned** |
| **Day 4** | React + Vite + Tailwind PWA frontend, 9 pages, Recharts dashboards, AI Copilot UI | **Planned** |
| **Day 5** | End-to-end validation across 3 synthetic MSME profiles, bug fixes, PWA polish, hackathon pitch prep | **Planned** |

---

## 2. Detailed Day-by-Day Plan

### Day 1 – Foundation & Planning (Completed)
- Inspect workspace and establish clean folder structure (`client/`, `server/`, `dataset/`, `docs/`).
- Document problem statement, system architecture, 6 MongoDB schemas, 11 REST API contracts, and FHI math.
- Author 3 synthetic Indian MSME CSV datasets (`healthy_business.csv`, `stressed_business.csv`, `irregular_business.csv`).
- Define 9-page React PWA design system (dark navy, electric blue, cyan highlights).

### Day 2 – Backend Core & Data Ingestion
- Initialize `server/` (`express`, `mongoose`, `jsonwebtoken`, `bcryptjs`, `csv-parser`, `multer`, `cors`, `dotenv`).
- Implement `.env.example` and MongoDB connection module.
- Implement the 6 Mongoose models from `docs/database-schema.md`.
- Build and test auth routes (`POST /api/auth/register`, `POST /api/auth/login`) and ownership middleware.
- Build business CRUD (`GET/POST /api/business`) and CSV ingestion (`POST /api/transactions/upload`, `GET /api/transactions`).

### Day 3 – Financial Intelligence Engine
- Implement `fhiService.js` computing the 5 weighted FHI components (30/25/20/15/10) and risk bands.
- Implement `anomalyService.js` for unusual expenses, duplicate transactions, and frequency spikes.
- Implement `forecastService.js` for 30-day EMA + day-of-week projections with confidence intervals.
- Implement `simulatorService.js` and `copilotService.js` (rule-grounded plain-language insights).
- Wire all `/api/analytics/*` endpoints (`summary`, `health`, `forecast`, `alerts`, `simulate`).

### Day 4 – Frontend React PWA
- Initialize `client/` with Vite, React, Tailwind CSS, Axios, React Router, Recharts, Lucide React, and PWA manifest.
- Implement dark navy/electric blue/cyan theme tokens and responsive sidebar + mobile bottom navigation shell.
- Build auth pages (`Login`, `Register`) and core analytics pages (`Dashboard`, `Transactions`, `Forecast`, `Financial Health`).
- Build interactive pages (`AI Financial Copilot`, `Scenario Simulator`, `Settings`).

### Day 5 – Verification & Hackathon Demo Prep
- Seed/upload all three synthetic datasets (`healthy_business.csv`, `stressed_business.csv`, `irregular_business.csv`) into separate demo businesses under a demo user.
- Verify that:
  - Healthy profile scores `>= 80` (`HEALTHY`) with stable positive forecast.
  - Stressed profile scores `< 60` (`STRESSED`/`CRITICAL`) with cash-crunch warning.
  - Irregular profile triggers duplicate transaction, expense spike, and frequency alerts.
- Test responsive desktop & mobile layouts and verify no secrets or `.env` files are committed.
