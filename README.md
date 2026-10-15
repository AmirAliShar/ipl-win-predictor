# 🏏 IPL Match Outcome Prediction & Analytics Platform

[![Python](https://img.shields.io/badge/Python-3.11%20%7C%203.12-blue?logo=python)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688?logo=fastapi)](https://fastapi.tiangolo.com)
[![Scikit-Learn](https://img.shields.io/badge/scikit--learn-1.4+-F7931E?logo=scikitlearn)](https://scikit-learn.org)
[![React](https://img.shields.io/badge/React-18+-61DAFB?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6?logo=typescript)](https://www.typescriptlang.org)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4+-38B2AC?logo=tailwindcss)](https://tailwindcss.com)
[![Tests](https://img.shields.io/badge/pytest-19%20passed-brightgreen?logo=pytest)](https://pytest.org)

An enterprise-grade, production-oriented **IPL Match Outcome Prediction & Sports Analytics Platform** designed for AI Engineer and Data Scientist portfolios. The system performs probabilistic second-innings run chase inference using a strictly validated Scikit-Learn Logistic Regression model trained on 68,206 ball-by-ball deliveries across IPL history.

---

## 📌 Table of Contents

- [Architectural Overview](#-architectural-overview)
- [Key Features](#-key-features)
- [Critical Machine Learning Bug Fix](#-critical-machine-learning-bug-fix)
- [Model Evaluation & Benchmarks](#-model-evaluation--benchmarks)
- [Project Structure](#-project-structure)
- [API Documentation](#-api-documentation)
- [Quickstart & Local Installation](#-quickstart--local-installation)
- [Testing](#-testing)
- [Docker & Containerized Deployment](#-docker--containerized-deployment)
- [Responsible AI & Limitations](#-responsible-ai--limitations)

---

## 🏗️ Architectural Overview

The platform is decoupled into a high-performance **FastAPI asynchronous REST backend** and a modern **React + TypeScript + Tailwind CSS analytics frontend**:

```
+-------------------------------------------------------------+
|                 React 18 + TypeScript Client                |
|  - Live Match State Workspace (Sliders & Steppers)          |
|  - Real-Time Situation Bar (Runs Needed, RRR vs CRR)        |
|  - Dual-Team Probability Gauge & Comparative Spread         |
|  - Explainable AI Log-Odds Feature Attribution Waterfall    |
|  - Verified Test-Set Benchmark & Confusion Matrix Analytics |
|  - Audit Trail / History Archive & Instant Re-loader        |
+------------------------------+------------------------------+
                               | REST JSON API (/api)
                               v
+-------------------------------------------------------------+
|                     FastAPI REST Backend                    |
|  - Pydantic v2 Request/Response Validation                  |
|  - Thread-Safe Singleton ML Model Loader                    |
|  - Boundary & Terminal State Resolution (Target, All Out)   |
|  - Log-Odds Feature Decomposition: w_i * x_i                |
|  - Sub-5ms Inference Latency Instrumentation                |
+------------------------------+------------------------------+
                               |
                               v
+-------------------------------------------------------------+
|               Trained Scikit-Learn Model                    |
|  - Binary Logistic Regression (L2 penalty)                  |
|  - Preserved 12-Class Alphabetical LabelEncoders            |
|  - 8-Feature Input Matrix:                                  |
|    [batting_team, bowling_team, city, target_runs,          |
|     balls_left, wickets_left, total_runs, rrr]              |
+-------------------------------------------------------------+
```

---

## ✨ Key Features

1. **Live Chase Probability Engine**: Real-time prediction of batting vs bowling winning probabilities during second-innings run chases.
2. **Deterministic Terminal State Handling**: Correctly handles boundary conditions:
   - Target Reached (`current_score >= target_runs`): 100% batting win without invoking model.
   - All Out (`wickets_left == 0`): 0% batting win / 100% bowling win.
   - Balls Exhausted (`balls_left == 0`): Correctly resolves bowling victory or match tie.
3. **Explainable AI (XAI)**: Decomposes linear model log-odds ($z = w_0 + \sum w_i x_i$) to visually show whether wickets in hand, RRR, or venue favor the chasing or defending team.
4. **Interactive Situation Dynamics**: Calculates Runs Required, Overs Bowled, Overs Remaining, Current Run Rate (CRR), and Required Run Rate (RRR) live as user adjusts sliders.
5. **Session Audit History**: Stores recent inferences with timestamps, input scenarios, and outputs, with one-click reloading.

---

## 🔍 Critical Machine Learning Bug Fix

During our audit of the prototype code (`08b_IPL.py`) vs the training notebook (`08_IPL_cricket_data_analysis.ipynb`), we identified a critical data pipeline bug:

- **Legacy Flaw**: The prototype assigned arbitrary sequential integers to teams (`teams = {team: idx for idx, team in enumerate(selected_team)}`), ignoring the training `LabelEncoder` vocabulary. Because legacy teams (`Deccan Chargers`, `Delhi Daredevils`) were present in the training data, team indices were mismatched (e.g., Delhi Capitals was fed as index 1 instead of 2, Gujarat Titans as 2 instead of 4, KKR as 3 instead of 5).
- **Production Correction**: Our platform verified and preserved the exact 12-class alphabetized encoding and 32-city mapping fitted during training:
  - `Chennai Super Kings` (0), `Delhi Capitals` (2), `Gujarat Titans` (4), `Kolkata Knight Riders` (5), `Lucknow Super Giants` (6), `Mumbai Indians` (7), `Punjab Kings` (8), `Rajasthan Royals` (9), `Royal Challengers Bengaluru` (10), `Sunrisers Hyderabad` (11).

---

## 📊 Model Evaluation & Benchmarks

All metrics below are verified on a held-out test split of **13,642 deliveries** (20% of 68,206):

| Metric | Score | Benchmark / Interpretation |
| :--- | :--- | :--- |
| **Test Accuracy** | **74.13%** | **+19.21%** lift over majority baseline (54.92%) |
| **ROC-AUC** | **0.8248** | Strong class ranking separation |
| **Precision** | **71.25%** | High positive prediction reliability |
| **Recall** | **71.45%** | High sensitivity to chasing momentum |
| **F1-Score** | **71.35%** | Harmonic balance between precision and recall |
| **Log Loss** | **0.5079** | Low cross-entropy error |
| **Brier Score** | **0.1701** | Well-calibrated probabilistic forecast |

### Confusion Matrix (13,642 Test Deliveries)

| Actual \ Predicted | Predicted Bowling Win (0) | Predicted Batting Win (1) |
| :--- | :---: | :---: |
| **Actual Bowling Win (0)** | **5,719 (TN)** | 1,773 (FP) |
| **Actual Batting Win (1)** | 1,756 (FN) | **4,394 (TP)** |

### Top Logistic Regression Coefficients

| Feature | Coefficient | Real-World Impact |
| :--- | :---: | :--- |
| `wickets_left` | **+0.54559** | **Dominant positive driver**: More wickets in hand exponentially elevates chase capability. |
| `rrr` | **-0.40011** | **Dominant negative pressure**: Required run rates above 11.0 RPO heavily suppress win chances. |
| `batting_team` | +0.07388 | Team-level historical win bias. |
| `bowling_team` | +0.03502 | Defending team coefficient. |
| `balls_left` | -0.01655 | Death over countdown pressure. |
| `target_runs` | -0.00676 | Raw target difficulty. |
| `city` | +0.00547 | Venue/boundary size adjustment. |
| `total_runs` | +0.00387 | Cumulative runs on board. |

---

## 📁 Project Structure

```
IPL cricket project/
├── backend/
│   ├── app/
│   │   ├── main.py                     # FastAPI app, CORS, lifespan, static mounting
│   │   ├── core/
│   │   │   └── config.py               # Pydantic SettingsConfigDict
│   │   ├── schemas/
│   │   │   └── prediction.py           # Match prediction & evaluation Pydantic schemas
│   │   ├── services/
│   │   │   ├── model_loader.py         # Thread-safe cached singleton model loader
│   │   │   └── prediction_service.py   # Business logic, XAI, terminal states, history
│   │   ├── api/
│   │   │   └── routes/
│   │   │       ├── predictions.py      # POST /predict, GET & DELETE /history
│   │   │       ├── metadata.py         # GET /metadata
│   │   │       └── model_info.py       # GET /model-info, GET /health
│   │   └── static/
│   │       └── index.html              # Embedded interactive single-page dashboard
│   ├── tests/
│   │   ├── test_model_loader.py        # Model integrity & feature contract tests
│   │   ├── test_prediction_service.py  # Business logic & edge case tests
│   │   └── test_api_routes.py          # API status codes & schema validation tests
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/                 # Navbar, Footer, MatchSituationBar, WinProbabilityCard
│   │   ├── pages/                      # DashboardPage, PredictorPage, AnalyticsPage, ModelInfoPage, HistoryPage
│   │   ├── lib/                        # API client & UI utils
│   │   ├── types/                      # TypeScript schemas
│   │   ├── App.tsx
│   │   └── index.css                   # Tailwind styles & sports-tech design tokens
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
├── IPL_model.pkl                       # Trained Scikit-Learn Logistic Regression model
├── matches.csv                         # IPL matches historical dataset
├── deliveries.csv                      # IPL ball-by-ball deliveries dataset
├── Dockerfile.backend
├── Dockerfile.frontend
├── docker-compose.yml
├── requirements.txt                    # Top-level Python requirements
└── README.md
```

---

## 🔌 API Documentation

FastAPI provides interactive Swagger documentation automatically at `http://localhost:8000/docs`.

### Core Endpoints

#### 1. `GET /api/health`
Returns system status and model artifact availability.
```json
{
  "status": "healthy",
  "model_status": {
    "loaded": true,
    "model_type": "LogisticRegression",
    "classes": [0, 1],
    "feature_count": 8
  },
  "version": "1.0.0"
}
```

#### 2. `GET /api/metadata`
Returns supported teams, venues, feature order, and sample match data.

#### 3. `POST /api/predict`
Calculates win probability and feature contributions.
**Request:**
```json
{
  "batting_team": "Royal Challengers Bengaluru",
  "bowling_team": "Chennai Super Kings",
  "city": "Bengaluru",
  "target_runs": 185,
  "current_score": 115,
  "balls_left": 42,
  "wickets_left": 7
}
```
**Response:**
```json
{
  "batting_team": "Royal Challengers Bengaluru",
  "bowling_team": "Chennai Super Kings",
  "city": "Bengaluru",
  "batting_win_probability": 62.67,
  "bowling_win_probability": 37.33,
  "situation": {
    "runs_required": 70,
    "balls_remaining": 42,
    "overs_remaining": 7.0,
    "overs_completed": 13.0,
    "wickets_remaining": 7,
    "current_run_rate": 8.85,
    "required_run_rate": 10.00,
    "match_state": "in_progress"
  },
  "feature_contributions": [
    {
      "feature": "wickets_left",
      "label": "Wickets in Hand",
      "value": 7.0,
      "coefficient": 0.54559,
      "contribution": 3.819,
      "direction": "favors_batting"
    },
    {
      "feature": "rrr",
      "label": "Required Run Rate (RRR)",
      "value": 10.0,
      "coefficient": -0.40011,
      "contribution": -4.001,
      "direction": "favors_bowling"
    }
  ],
  "prediction_latency_ms": 2.15,
  "model_version": "1.0.0-logistic-regression"
}
```

#### 4. `GET /api/model-info`
Returns full mathematical weights, evaluation metrics, and calibration analysis.

#### 5. `GET /api/history` & `DELETE /api/history`
Retrieves or clears the session inference audit log.

---

## 🚀 Quickstart & Local Installation

### Prerequisites
- Python 3.11+
- Node.js 18+ (for React Vite frontend)

### 1. Run the FastAPI Backend
```bash
# From project root:
uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```
- API Docs: `http://localhost:8000/docs`
- Direct Interactive Dashboard: `http://localhost:8000/app`

### 2. Run the React Frontend
```bash
cd frontend
npm install
npm run dev
```
- Open `http://localhost:5173` in your browser.

---

## 🧪 Testing

The platform includes a comprehensive automated test suite covering model integrity, edge cases, and API routes:

```bash
python -m pytest backend/tests -v
```

**Results (19 passed):**
- `test_root_endpoint`: PASSED
- `test_health_endpoint`: PASSED
- `test_metadata_endpoint`: PASSED
- `test_model_info_endpoint`: PASSED
- `test_predict_success`: PASSED
- `test_predict_same_team_fails_validation`: PASSED
- `test_predict_invalid_target_fails`: PASSED
- `test_history_endpoints`: PASSED
- `test_model_loader_singleton`: PASSED
- `test_model_loaded_successfully`: PASSED
- `test_expected_features_contract`: PASSED
- `test_model_inference_on_sample_vector`: PASSED
- `test_valid_match_prediction`: PASSED
- `test_target_already_achieved_terminal_state`: PASSED
- `test_all_out_terminal_state`: PASSED
- `test_balls_exhausted_terminal_state`: PASSED
- `test_tied_match_state`: PASSED
- `test_unknown_team_raises_value_error`: PASSED
- `test_history_logging`: PASSED

---

## 🐳 Docker & Containerized Deployment

Deploy the entire stack with Docker Compose:

```bash
docker-compose up --build
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8000`

---

## 🛡️ Responsible AI & Limitations

1. **Probabilistic Nature**: Predictions represent conditional probability expectations based on historical delivery outcomes. Cricket is non-deterministic; a single exceptional over can reverse win probability.
2. **Batter & Bowler Micro-Matchups**: The model evaluates macroscopic match state (score, wickets, balls, teams, venue). Player-level head-to-head match-ups (e.g. Bumrah bowling to Kohli) are not modeled in this tier.
3. **Weather & Duckworth-Lewis**: Rain-affected matches and revised DLS par scores are not dynamically recalculated.
