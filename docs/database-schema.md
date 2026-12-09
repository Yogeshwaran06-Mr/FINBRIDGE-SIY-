# FinBridge SIY – Database Schema Design

## 1. Overview & Ownership Model

FinBridge SIY uses **MongoDB** with **Mongoose** ODM. The data model is organized around a strict ownership hierarchy:

- **One `User` can own multiple `Businesses`** (e.g., an MSME entrepreneur operating both a retail kirana store and a wholesale distribution unit).
- **One `Business` owns multiple `Transactions`, `FinancialProfiles`, `Forecasts`, and `Alerts`**.
- Every business-scoped query in the backend must validate `business.ownerId === authenticatedUser._id` to enforce tenant isolation.

> [!NOTE]
> **Day 1 Status**: This document defines the complete schema design for Day 2 Mongoose implementation. No database collections have been instantiated yet.

---

## 2. Entity-Relationship Diagram

```mermaid
erDiagram
    Users ||--o{ Businesses : "owns (ownerId)"
    Businesses ||--o{ Transactions : "records (businessId)"
    Businesses ||--o{ FinancialProfiles : "generates (businessId)"
    Businesses ||--o{ Forecasts : "projects (businessId)"
    Businesses ||--o{ Alerts : "triggers (businessId)"
    Users ||--o{ Transactions : "uploads (uploadedBy)"

    Users {
        ObjectId _id PK
        string fullName
        string email UK
        string passwordHash
        string phone
        string role
        boolean isActive
        date lastLoginAt
        date createdAt
        date updatedAt
    }

    Businesses {
        ObjectId _id PK
        ObjectId ownerId FK
        string businessName
        string businessType
        string industryCategory
        string gstNumber
        string city
        string state
        string currency
        number monthlyFixedObligations
        number cashReserveBalance
        number activeLoanCount
        date createdAt
        date updatedAt
    }

    Transactions {
        ObjectId _id PK
        ObjectId businessId FK
        ObjectId uploadedBy FK
        date transactionDate
        string type
        string category
        number amount
        string currency
        string description
        string referenceId
        string source
        boolean isAnomaly
        array anomalyFlags
        date createdAt
        date updatedAt
    }

    FinancialProfiles {
        ObjectId _id PK
        ObjectId businessId FK
        date calculatedAt
        date periodStart
        date periodEnd
        number fhiScore
        string riskBand
        object components
        number totalIncome
        number totalExpense
        number totalRepayment
        number netCashFlow
        number dailyBurnRate
        number runwayDays
        date createdAt
    }

    Forecasts {
        ObjectId _id PK
        ObjectId businessId FK
        date generatedAt
        number horizonDays
        string method
        number baselineBalance
        number projectedEndBalance
        number projectedMinBalance
        boolean deficitRiskFlag
        array dailyProjections
        object assumptions
        date createdAt
    }

    Alerts {
        ObjectId _id PK
        ObjectId businessId FK
        array relatedTransactionIds
        string alertType
        string severity
        string title
        string message
        string recommendedAction
        string status
        date detectedAt
        date resolvedAt
    }
```

---

## 3. Collection Specifications

### 3.1 `Users`

Stores registered MSME owners/operators.

| Field Name | Data Type | Required | Validation / Constraints | Description |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | Primary key | Unique user identifier |
| `fullName` | `String` | Yes | `trim`, minLength `2`, maxLength `100` | Owner's display name |
| `email` | `String` | Yes | `unique`, `lowercase`, `trim`, valid email regex | Login identifier |
| `passwordHash` | `String` | Yes | Min length `60` (bcryptjs hash), `select: false` | Hashed password (never exposed) |
| `phone` | `String` | No | Optional 10–15 digit Indian mobile pattern | Contact number |
| `role` | `String` | Yes | Enum: `['OWNER', 'ANALYST']`, default `'OWNER'` | Role within platform |
| `isActive` | `Boolean` | Yes | Default `true` | Account active status |
| `lastLoginAt` | `Date` | No | Valid ISO date | Timestamp of most recent login |
| `createdAt` | `Date` | Auto | Mongoose `timestamps: true` | Creation timestamp |
| `updatedAt` | `Date` | Auto | Mongoose `timestamps: true` | Last update timestamp |

**Indexes**: `{ email: 1 }` (unique).

---

### 3.2 `Businesses`

Represents an MSME entity owned by a `User`. One user may own multiple businesses.

| Field Name | Data Type | Required | Validation / Constraints | Description |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | Primary key | Unique business identifier |
| `ownerId` | `ObjectId` | Yes | Ref: `'Users'`, indexed | Owning user ID |
| `businessName` | `String` | Yes | `trim`, minLength `2`, maxLength `120` | Legal or trade name |
| `businessType` | `String` | Yes | Enum: `['RETAIL', 'WHOLESALE', 'MANUFACTURING', 'SERVICES', 'OTHER']` | Operating model |
| `industryCategory` | `String` | No | `trim`, maxLength `80` (e.g., `'Kirana & Groceries'`) | Sub-sector label |
| `gstNumber` | `String` | No | Optional 15-char alphanumeric GSTIN regex | Optional tax identifier |
| `city` | `String` | No | `trim`, maxLength `60` | City location |
| `state` | `String` | No | `trim`, maxLength `60` | State location |
| `currency` | `String` | Yes | Default `'INR'`, enum `['INR']` | Base ledger currency |
| `monthlyFixedObligations` | `Number` | Yes | Min `0`, default `0` | Baseline monthly rent/payroll/EMI |
| `cashReserveBalance` | `Number` | Yes | Min `0`, default `0` | Starting cash-on-hand / bank balance in INR |
| `activeLoanCount` | `Number` | Yes | Integer, min `0`, default `0` | Count of active credit lines |
| `createdAt` | `Date` | Auto | Mongoose `timestamps: true` | Creation timestamp |
| `updatedAt` | `Date` | Auto | Mongoose `timestamps: true` | Last update timestamp |

**Indexes**: `{ ownerId: 1, createdAt: -1 }`.

---

### 3.3 `Transactions`

Stores granular ledger transactions imported via CSV or entered manually.

| Field Name | Data Type | Required | Validation / Constraints | Description |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | Primary key | Unique transaction ID |
| `businessId` | `ObjectId` | Yes | Ref: `'Businesses'`, indexed | Owning business ID |
| `uploadedBy` | `ObjectId` | Yes | Ref: `'Users'` | User who uploaded/created record |
| `transactionDate` | `Date` | Yes | Valid date, indexed | Transaction occurrence date |
| `type` | `String` | Yes | Enum: `['INCOME', 'EXPENSE', 'REPAYMENT']` | Cash flow direction/nature |
| `category` | `String` | Yes | `trim`, minLength `2`, maxLength `60` | E.g., `Sales`, `Inventory`, `Rent`, `Loan EMI` |
| `amount` | `Number` | Yes | Strictly `> 0`, finite number | Amount in INR |
| `currency` | `String` | Yes | Default `'INR'`, enum `['INR']` | Transaction currency |
| `description` | `String` | Yes | `trim`, maxLength `250` | Human-readable narration |
| `referenceId` | `String` | Yes | `trim`, maxLength `80` | Ledger/UPI/invoice reference (non-unique globally to allow duplicate anomaly detection) |
| `source` | `String` | Yes | Enum: `['CSV_UPLOAD', 'MANUAL']`, default `'CSV_UPLOAD'` | Ingestion channel |
| `isAnomaly` | `Boolean` | Yes | Default `false` | Flagged by anomaly detector |
| `anomalyFlags` | `[String]` | No | Enum elements: `['UNUSUAL_EXPENSE', 'DUPLICATE_TX', 'FREQUENCY_SPIKE']` | Specific anomaly reasons |
| `createdAt` | `Date` | Auto | Mongoose `timestamps: true` | Ingestion timestamp |
| `updatedAt` | `Date` | Auto | Mongoose `timestamps: true` | Last update timestamp |

**Indexes**:
- `{ businessId: 1, transactionDate: -1 }` (primary timeline query)
- `{ businessId: 1, type: 1, transactionDate: -1 }` (analytics aggregation)
- `{ businessId: 1, referenceId: 1 }` (duplicate detection lookup)

---

### 3.4 `FinancialProfiles`

Stores point-in-time Financial Health Index (FHI) snapshots for a business so historical health trends can be tracked.

| Field Name | Data Type | Required | Validation / Constraints | Description |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | Primary key | Snapshot ID |
| `businessId` | `ObjectId` | Yes | Ref: `'Businesses'`, indexed | Target business |
| `calculatedAt` | `Date` | Yes | Default `Date.now` | Calculation timestamp |
| `periodStart` | `Date` | Yes | Must be `<= periodEnd` | Window start date |
| `periodEnd` | `Date` | Yes | Must be `>= periodStart` | Window end date |
| `fhiScore` | `Number` | Yes | Range `0` to `100` | Weighted composite FHI score |
| `riskBand` | `String` | Yes | Enum: `['HEALTHY', 'MODERATE', 'STRESSED', 'CRITICAL']` | Classification band |
| `components` | `Object` | Yes | Embedded subdocument (see below) | Breakdown of the 5 FHI pillars |
| `totalIncome` | `Number` | Yes | Min `0` | Sum of `INCOME` in window (INR) |
| `totalExpense` | `Number` | Yes | Min `0` | Sum of `EXPENSE` in window (INR) |
| `totalRepayment` | `Number` | Yes | Min `0` | Sum of `REPAYMENT` in window (INR) |
| `netCashFlow` | `Number` | Yes | `totalIncome - (totalExpense + totalRepayment)` | Net cash flow in INR |
| `dailyBurnRate` | `Number` | Yes | Min `0` | Average daily outflow (INR/day) |
| `runwayDays` | `Number` | Yes | Min `0` (capped e.g. `365` if cash-positive) | Estimated cash runway in days |
| `createdAt` | `Date` | Auto | Mongoose `timestamps: true` | Record creation time |

**Embedded `components` structure** (each pillar contains `score` [0–100], `weight` [0–1], `weightedContribution`, and `explanation`):
- `cashFlowStability` (`weight: 0.30`)
- `repaymentConsistency` (`weight: 0.25`)
- `creditExposure` (`weight: 0.20`)
- `expenseManagement` (`weight: 0.15`)
- `transactionRegularity` (`weight: 0.10`)

**Indexes**: `{ businessId: 1, calculatedAt: -1 }`.

---

### 3.5 `Forecasts`

Stores generated 30-day cash-flow projections for a business.

| Field Name | Data Type | Required | Validation / Constraints | Description |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | Primary key | Forecast ID |
| `businessId` | `ObjectId` | Yes | Ref: `'Businesses'`, indexed | Target business |
| `generatedAt` | `Date` | Yes | Default `Date.now` | Generation timestamp |
| `horizonDays` | `Number` | Yes | Integer, min `7`, max `90`, default `30` | Projection window |
| `method` | `String` | Yes | Default `'EMA_SEASONAL_BASELINE_V1'` | Statistical method identifier |
| `baselineBalance` | `Number` | Yes | Finite number | Opening cash balance used (INR) |
| `projectedEndBalance` | `Number` | Yes | Finite number | Projected balance on day `N` (INR) |
| `projectedMinBalance` | `Number` | Yes | Finite number | Lowest projected balance within horizon |
| `deficitRiskFlag` | `Boolean` | Yes | Default `false` | `true` if `projectedMinBalance < 0` |
| `dailyProjections` | `[Object]` | Yes | Array length = `horizonDays` | Day-by-day forecast points |
| `assumptions` | `Object` | No | `{ avgDailyInflow, avgDailyOutflow, volatilitySD }` | Parameters used for explainability |
| `createdAt` | `Date` | Auto | Mongoose `timestamps: true` | Record creation time |

**Each item in `dailyProjections`**:
- `date` (`Date`, required)
- `expectedInflow` (`Number`, min `0`)
- `expectedOutflow` (`Number`, min `0`)
- `projectedBalance` (`Number`)
- `lowerBound` (`Number`)
- `upperBound` (`Number`)

**Indexes**: `{ businessId: 1, generatedAt: -1 }`.

---

### 3.6 `Alerts`

Stores actionable risk notifications and anomaly alerts generated by the Financial Intelligence Engine.

| Field Name | Data Type | Required | Validation / Constraints | Description |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | Primary key | Alert ID |
| `businessId` | `ObjectId` | Yes | Ref: `'Businesses'`, indexed | Target business |
| `relatedTransactionIds` | `[ObjectId]` | No | Refs: `'Transactions'` | Offending or duplicate transactions |
| `alertType` | `String` | Yes | Enum: `['UNUSUAL_EXPENSE', 'DUPLICATE_TRANSACTION', 'CASH_CRUNCH_WARNING', 'REPAYMENT_DUE_PRESSURE', 'IRREGULAR_ACTIVITY']` | Alert classification |
| `severity` | `String` | Yes | Enum: `['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']` | Risk urgency |
| `title` | `String` | Yes | `trim`, maxLength `120` | Short summary headline |
| `message` | `String` | Yes | `trim`, maxLength `500` | Plain-language explanation with INR amounts |
| `recommendedAction` | `String` | No | `trim`, maxLength `300` | Concrete next step for the MSME owner |
| `status` | `String` | Yes | Enum: `['UNREAD', 'ACKNOWLEDGED', 'RESOLVED']`, default `'UNREAD'` | Workflow state |
| `detectedAt` | `Date` | Yes | Default `Date.now` | Detection timestamp |
| `resolvedAt` | `Date` | No | Optional date | Resolution timestamp |

**Indexes**: `{ businessId: 1, status: 1, severity: 1, detectedAt: -1 }`.
