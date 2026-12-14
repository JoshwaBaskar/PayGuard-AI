# PayGuard AI — Intelligent Payment Security Platform

PayGuard AI is a production-style React 19 + TypeScript frontend for enterprise online payment fraud detection, real-time risk scoring, alert triage, investigation case management, and ML evaluation monitoring.

> **Important Status Notice:** This repository implements the complete frontend application. External backend services (Java 21 / Spring Boot 3.x REST API with MySQL and Python FastAPI / Scikit-learn ML service) are separate services not included in this frontend workspace. When those services are not connected, the UI clearly labels demonstration datasets, client-side heuristic scoring, and illustrative model metrics.

---

## Architecture & Integration Targets

- **Frontend (Implemented):** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Recharts, Lucide React
- **Core Backend Target (External):** Java 21, Spring Boot 3.x, Spring Security (JWT + RBAC: `ADMIN`, `ANALYST`, `INVESTIGATOR`), MySQL
- **Machine Learning Target (External):** Python, FastAPI, Scikit-learn, Pandas, NumPy

### Environment Variables

Copy `.env.example` to `.env` and configure your service endpoints:

```bash
VITE_API_BASE_URL="http://localhost:8080/api/v1"
VITE_ML_API_URL="http://localhost:8000/api/v1"
VITE_API_TIMEOUT_MS="10000"
```

---

## Implemented Modules

1. **Overview (`/`)** — 6 primary KPIs, 6 interactive Recharts analytics visualizations (volume over time, fraud vs. legitimate distribution, daily fraud trends, transaction value trends, payment method distribution, geographic risk breakdown), recent transactions, latest alerts, high-risk transaction panel, and ML health indicator.
2. **Transactions (`/transactions`)** — Search, date/amount/risk/type filtering, multi-column sorting, pagination, CSV export, and slide-over telemetry drawer.
3. **Fraud Detection (`/fraud-detection`)** — Transaction attribute submission form, 0–100 risk score gauge, probability & category readout, contributing factor breakdown, and FastAPI ML `/predict` integration with clearly labeled demo heuristic fallback.
4. **Fraud Alerts (`/fraud-alerts`)** — Severity & status filtering, investigator assignment, review/escalate/resolve workflow actions, notes, and alert history.
5. **Analytics (`/analytics`)** — Multi-axis Recharts visualizations for anomaly rates, payment rail exposure, and risk score distributions.
6. **Model Performance (`/model-performance`)** — Illustrative evaluation metrics (Accuracy, Precision, Recall, F1, ROC-AUC, PR-AUC), confusion matrix, Precision-Recall curve, feature importance, and dataset metadata.
7. **Investigation Center (`/investigations`)** — Case queue, forensic timeline, related transactions, account activity baseline, risk indicators, notes, evidence records, and final investigation decision.
8. **Audit Logs (`/audit-logs`)** — Filterable chronological log of authentication, alert, case, and RBAC events.
9. **Settings (`/settings`)** — Service connectivity probe, risk threshold configuration, and RBAC matrix.
10. **Auth & Profile (`/login`, `/register`, `/forgot-password`, `/profile`)** — Prepared for Spring Security JWT authentication and role-based workflows.

---

## Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

Type-check:

```bash
npm run lint
```

---

## Remaining Backend Integration Tasks

1. Implement Spring Boot 3.x + Spring Security JWT endpoints (`/auth/login`, `/auth/register`, `/auth/forgot-password`, `/users/me`, `/transactions`, `/alerts`, `/investigations`, `/analytics/overview`, `/health`) backed by MySQL with server-side RBAC enforcement.
2. Train and evaluate the Scikit-learn fraud classification pipeline and expose FastAPI endpoints (`/predict`, `/model/performance`, `/health`).
3. Configure CORS on both Spring Boot and FastAPI to allow the frontend origin and Bearer `Authorization` headers.
4. Run end-to-end integration, security, and penetration testing before production deployment.
