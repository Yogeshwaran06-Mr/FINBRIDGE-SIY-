# FinBridge SIY – REST API Contracts (Planned)

> [!NOTE]
> **Day 1 Status**: These REST API contracts define the interface between the React frontend and Express backend for Day 2–4 implementation. **None of these endpoints are implemented yet.**

---

## 1. General Conventions

- **Base URL**: `/api` (e.g., `http://localhost:5000/api` in local development)
- **Content-Type**: `application/json` (except `POST /api/transactions/upload`, which accepts `multipart/form-data`)
- **Authentication**: Bearer JWT in `Authorization: Bearer <token>` header for all protected endpoints
- **Business Scoping**: Multi-business owners pass `businessId` via query parameter or request body; the server verifies `business.ownerId === req.user.id`
- **Standard Error Response Envelope**:
  ```json
  {
    "success": false,
    "error": {
      "code": "VALIDATION_ERROR",
      "message": "Human-readable error summary",
      "details": []
    }
  }
  ```

---

## 2. Endpoint Contracts

### 2.1 `POST /api/auth/register`
- **Purpose**: Register a new MSME owner account.
- **Authentication**: None (Public)
- **Request Body** (`application/json`):
  ```json
  {
    "fullName": "Ramesh Agarwal",
    "email": "ramesh@agarwaltraders.in",
    "password": "StrongPassword@123",
    "phone": "9876543210"
  }
  ```
- **Expected Response** (`201 Created`):
  ```json
  {
    "success": true,
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "id": "6650a1b2c3d4e5f600000001",
        "fullName": "Ramesh Agarwal",
        "email": "ramesh@agarwaltraders.in",
        "role": "OWNER"
      }
    }
  }
  ```
- **Possible Errors**:
  - `400 Bad Request`: Missing required fields or weak password
  - `409 Conflict`: Email already registered
  - `500 Internal Server Error`: Unexpected server error

---

### 2.2 `POST /api/auth/login`
- **Purpose**: Authenticate an existing user and issue a JWT token.
- **Authentication**: None (Public)
- **Request Body** (`application/json`):
  ```json
  {
    "email": "ramesh@agarwaltraders.in",
    "password": "StrongPassword@123"
  }
  ```
- **Expected Response** (`200 OK`):
  ```json
  {
    "success": true,
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "id": "6650a1b2c3d4e5f600000001",
        "fullName": "Ramesh Agarwal",
        "email": "ramesh@agarwaltraders.in",
        "role": "OWNER"
      }
    }
  }
  ```
- **Possible Errors**:
  - `400 Bad Request`: Missing email or password
  - `401 Unauthorized`: Invalid email or password
  - `500 Internal Server Error`: Unexpected server error

---

### 2.3 `GET /api/business`
- **Purpose**: List all businesses owned by the authenticated user.
- **Authentication**: Required (`Bearer JWT`)
- **Query Parameters**: None
- **Expected Response** (`200 OK`):
  ```json
  {
    "success": true,
    "data": {
      "businesses": [
        {
          "id": "6650a2c1c3d4e5f600000010",
          "businessName": "Agarwal Kirana & Provision Store",
          "businessType": "RETAIL",
          "industryCategory": "Kirana & Groceries",
          "city": "Jaipur",
          "state": "Rajasthan",
          "currency": "INR",
          "cashReserveBalance": 85000,
          "monthlyFixedObligations": 28000,
          "activeLoanCount": 1
        }
      ]
    }
  }
  ```
- **Possible Errors**:
  - `401 Unauthorized`: Missing or invalid JWT
  - `500 Internal Server Error`: Database query failure

---

### 2.4 `POST /api/business`
- **Purpose**: Create a new business profile under the authenticated user.
- **Authentication**: Required (`Bearer JWT`)
- **Request Body** (`application/json`):
  ```json
  {
    "businessName": "Agarwal Kirana & Provision Store",
    "businessType": "RETAIL",
    "industryCategory": "Kirana & Groceries",
    "gstNumber": "08ABCDE1234F1Z5",
    "city": "Jaipur",
    "state": "Rajasthan",
    "cashReserveBalance": 85000,
    "monthlyFixedObligations": 28000,
    "activeLoanCount": 1
  }
  ```
- **Expected Response** (`201 Created`):
  ```json
  {
    "success": true,
    "data": {
      "business": {
        "id": "6650a2c1c3d4e5f600000010",
        "ownerId": "6650a1b2c3d4e5f600000001",
        "businessName": "Agarwal Kirana & Provision Store",
        "businessType": "RETAIL",
        "currency": "INR"
      }
    }
  }
  ```
- **Possible Errors**:
  - `400 Bad Request`: Validation error (invalid `businessType`, negative balance, malformed `gstNumber`)
  - `401 Unauthorized`: Missing or invalid JWT
  - `500 Internal Server Error`: Persistence failure

---

### 2.5 `GET /api/transactions`
- **Purpose**: Retrieve paginated, filterable transactions for a specific owned business.
- **Authentication**: Required (`Bearer JWT`)
- **Query Parameters**:
  - `businessId` (required, string ObjectId)
  - `type` (optional: `INCOME | EXPENSE | REPAYMENT`)
  - `category` (optional: string)
  - `startDate` / `endDate` (optional: `YYYY-MM-DD`)
  - `anomalyOnly` (optional: `true | false`)
  - `page` (optional, default `1`), `limit` (optional, default `25`, max `100`)
- **Expected Response** (`200 OK`):
  ```json
  {
    "success": true,
    "data": {
      "transactions": [
        {
          "id": "6650a3d4c3d4e5f600000101",
          "transactionDate": "2026-11-05T00:00:00.000Z",
          "type": "INCOME",
          "category": "Retail Sales",
          "amount": 18500,
          "currency": "INR",
          "description": "Daily POS & UPI counter sales",
          "referenceId": "TXN-HL-20261105-01",
          "isAnomaly": false,
          "anomalyFlags": []
        }
      ],
      "pagination": {
        "page": 1,
        "limit": 25,
        "total": 32,
        "totalPages": 2
      }
    }
  }
  ```
- **Possible Errors**:
  - `400 Bad Request`: Missing or invalid `businessId` or date range
  - `401 Unauthorized`: Invalid JWT
  - `403 Forbidden`: User does not own the requested `businessId`
  - `404 Not Found`: Business not found

---

### 2.6 `POST /api/transactions/upload`
- **Purpose**: Upload and parse a CSV ledger file (`transactionDate,type,category,amount,description,referenceId`), validate rows, insert transactions, and trigger FHI/anomaly recalculation.
- **Authentication**: Required (`Bearer JWT`)
- **Request** (`multipart/form-data`):
  - `businessId` (form field, required)
  - `file` (CSV file, required, max `5 MB`)
- **Expected Response** (`201 Created`):
  ```json
  {
    "success": true,
    "data": {
      "insertedCount": 32,
      "rejectedCount": 0,
      "anomaliesDetected": 3,
      "fhiUpdated": true,
      "latestFhiScore": 84.5
    }
  }
  ```
- **Possible Errors**:
  - `400 Bad Request`: Missing file, unsupported file type, or missing required CSV headers
  - `401 Unauthorized`: Invalid JWT
  - `403 Forbidden`: Business not owned by user
  - `422 Unprocessable Entity`: All rows failed schema validation (includes row-level error summary)

---

### 2.7 `GET /api/analytics/summary`
- **Purpose**: Retrieve high-level financial KPIs, category breakdowns, and daily cash-flow series for the dashboard.
- **Authentication**: Required (`Bearer JWT`)
- **Query Parameters**:
  - `businessId` (required)
  - `days` (optional, default `30`)
- **Expected Response** (`200 OK`):
  ```json
  {
    "success": true,
    "data": {
      "currency": "INR",
      "periodDays": 30,
      "totalIncome": 412500,
      "totalExpense": 268000,
      "totalRepayment": 42000,
      "netCashFlow": 102500,
      "dailyBurnRate": 10333.33,
      "runwayDays": 365,
      "categoryBreakdown": [
        { "category": "Inventory Purchase", "type": "EXPENSE", "total": 185000 }
      ],
      "dailySeries": [
        { "date": "2026-11-01", "income": 15200, "outflow": 9400, "net": 5800 }
      ]
    }
  }
  ```
- **Possible Errors**:
  - `400 Bad Request`: Invalid `businessId`
  - `401 Unauthorized`: Invalid JWT
  - `403 Forbidden`: Ownership check failed
  - `404 Not Found`: No transactions found for business

---

### 2.8 `GET /api/analytics/health`
- **Purpose**: Compute or return the latest explainable Financial Health Index (FHI) breakdown across all 5 weighted components.
- **Authentication**: Required (`Bearer JWT`)
- **Query Parameters**:
  - `businessId` (required)
  - `recalculate` (optional boolean, default `false`)
- **Expected Response** (`200 OK`):
  ```json
  {
    "success": true,
    "data": {
      "disclaimer": "Prototype operational health metric only; not an official credit score.",
      "fhiScore": 84.2,
      "riskBand": "HEALTHY",
      "calculatedAt": "2026-12-09T15:30:00.000Z",
      "components": {
        "cashFlowStability": { "score": 88, "weight": 0.30, "weightedContribution": 26.4 },
        "repaymentConsistency": { "score": 92, "weight": 0.25, "weightedContribution": 23.0 },
        "creditExposure": { "score": 80, "weight": 0.20, "weightedContribution": 16.0 },
        "expenseManagement": { "score": 76, "weight": 0.15, "weightedContribution": 11.4 },
        "transactionRegularity": { "score": 74, "weight": 0.10, "weightedContribution": 7.4 }
      },
      "copilotRecommendations": [
        "Maintain current weekly inventory replenishment cycle to preserve 80+ FHI stability."
      ]
    }
  }
  ```
- **Possible Errors**:
  - `400 Bad Request` / `401 Unauthorized` / `403 Forbidden` / `404 Not Found`

---

### 2.9 `GET /api/analytics/forecast`
- **Purpose**: Return a 30-day forward cash-flow projection with upper/lower uncertainty bounds and deficit warning flags.
- **Authentication**: Required (`Bearer JWT`)
- **Query Parameters**:
  - `businessId` (required)
  - `horizonDays` (optional integer, default `30`, max `90`)
- **Expected Response** (`200 OK`):
  ```json
  {
    "success": true,
    "data": {
      "horizonDays": 30,
      "method": "EMA_SEASONAL_BASELINE_V1",
      "baselineBalance": 85000,
      "projectedEndBalance": 124600,
      "projectedMinBalance": 64200,
      "deficitRiskFlag": false,
      "dailyProjections": [
        {
          "date": "2026-12-10",
          "expectedInflow": 14200,
          "expectedOutflow": 10800,
          "projectedBalance": 88400,
          "lowerBound": 82100,
          "upperBound": 94700
        }
      ]
    }
  }
  ```
- **Possible Errors**:
  - `400 Bad Request` (`horizonDays` out of bounds) / `401 Unauthorized` / `403 Forbidden` / `404 Not Found`

---

### 2.10 `GET /api/analytics/alerts`
- **Purpose**: Fetch anomaly, duplicate transaction, and cash-crunch alerts for the active business.
- **Authentication**: Required (`Bearer JWT`)
- **Query Parameters**:
  - `businessId` (required)
  - `status` (optional: `UNREAD | ACKNOWLEDGED | RESOLVED`)
  - `severity` (optional: `LOW | MEDIUM | HIGH | CRITICAL`)
- **Expected Response** (`200 OK`):
  ```json
  {
    "success": true,
    "data": {
      "alerts": [
        {
          "id": "6650a5e1c3d4e5f600000301",
          "alertType": "DUPLICATE_TRANSACTION",
          "severity": "HIGH",
          "title": "Potential Duplicate Vendor Payment Detected",
          "message": "Two identical EXPENSE entries of INR 14,500 to 'Shree Balaji Distributors' occurred within 24 hours.",
          "recommendedAction": "Verify invoice #INV-409 with supplier before releasing next payment.",
          "status": "UNREAD",
          "detectedAt": "2026-12-09T15:30:00.000Z"
        }
      ]
    }
  }
  ```
- **Possible Errors**:
  - `400 Bad Request` / `401 Unauthorized` / `403 Forbidden` / `404 Not Found`

---

### 2.11 `POST /api/analytics/simulate`
- **Purpose**: Run a stateless "what-if" financial simulation over the next 30 days without modifying stored transactions.
- **Authentication**: Required (`Bearer JWT`)
- **Request Body** (`application/json`):
  ```json
  {
    "businessId": "6650a2c1c3d4e5f600000010",
    "incomeChangePercent": -15,
    "expenseChangePercent": -10,
    "receivableDelayDays": 5,
    "additionalMonthlyEmi": 12000
  }
  ```
- **Expected Response** (`200 OK`):
  ```json
  {
    "success": true,
    "data": {
      "baseline": {
        "fhiScore": 84.2,
        "projectedEndBalance": 124600,
        "projectedMinBalance": 64200
      },
      "simulated": {
        "fhiScore": 71.5,
        "riskBand": "MODERATE",
        "projectedEndBalance": 76300,
        "projectedMinBalance": 29400,
        "deficitRiskFlag": false,
        "dailyProjections": [
          { "date": "2026-12-10", "projectedBalance": 84100 }
        ]
      },
      "impactSummary": "A 15% revenue drop combined with a new INR 12,000 EMI lowers projected ending cash by INR 48,300 and reduces FHI by 12.7 points."
    }
  }
  ```
- **Possible Errors**:
  - `400 Bad Request`: Out-of-range simulation inputs (e.g., `incomeChangePercent < -90`)
  - `401 Unauthorized` / `403 Forbidden` / `404 Not Found`
