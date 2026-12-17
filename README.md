# LabFlow# LabFlow — Scientific Research Workbench

A full-stack, data-driven application for managing scientific experiments, processing laboratory instrument measurements, and visualizing analytical results.

LabFlow demonstrates how **React, FastAPI, PostgreSQL, Python, and Databricks** can work together to support scientific data capture, transformation, and analytics.

## Overview

LabFlow is designed around two primary workflows:

1. **Experiment Workbench:** Create, view, update, search, and delete scientific experiment records.
2. **Analytics Dashboard:** Explore processed instrument measurements, experiment-level statistics, and scientific KPIs.

The project uses a Medallion Architecture (Bronze, Silver, Gold) to organize analytical data transformations.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite, React Router |
| Backend | Python, FastAPI, Pydantic |
| Database | PostgreSQL, SQLAlchemy |
| Data Engineering | Python, Pandas, PySpark |
| Analytics | Databricks, Delta Lake, SQL |
| Testing | pytest, FastAPI TestClient |
| CI | GitHub Actions |
| Version Control | Git, GitHub |

## Architecture

```text
                     LabFlow
                        |
               React + TypeScript
                        |
                  Vite API Proxy
                        |
                      FastAPI
                        |
                   SQLAlchemy
                        |
                    PostgreSQL
                   /          \
             Experiments    Measurements
                   \          /
                    Data Export
                        |
                 Databricks Bronze
                        |
                 Databricks Silver
                        |
                 Databricks Gold
                        |
                  CSV Snapshot
                        |
                  FastAPI API
                        |
               Analytics Dashboard
```

The transactional database and analytical processing layers are separated to avoid mixing operational workloads with reporting and aggregation.

## Features

### Experiment Workbench

- Create new scientific experiments.
- View existing experiment records.
- Search by experiment name, scientist, or sample ID.
- Update experiment details.
- Delete experiment records.
- Validate incoming requests using Pydantic.
- Store records in PostgreSQL.

### Scientific Data Ingestion

- Import simulated instrument measurements from CSV.
- Validate required measurement fields.
- Associate measurements with experiments through foreign keys.
- Persist measurements using SQLAlchemy.
- Export experiment and measurement datasets for analytics.

### Databricks Medallion Pipeline

**Bronze — Raw Data**

Ingest exported experiments and instrument measurements.

**Silver — Validated Data**

Perform type conversions, whitespace cleaning, and basic data-quality checks.

**Gold — Analytics-Ready Data**

Join experiment metadata with measurements and calculate:

- Measurement counts.
- Average measurement values.
- Minimum and maximum values.
- Experiment-level summaries.

### Analytics Dashboard

- Total experiment count.
- Total instrument readings.
- Measurement type count.
- Average measurement comparison.
- Detailed experiment-level metrics.

The current dashboard architecture reads a manually exported Databricks Gold CSV snapshot through FastAPI.

### Testing and Continuous Integration

- API tests using pytest and FastAPI TestClient.
- Mocked database sessions through dependency overrides.
- Error handling with transaction rollback.
- GitHub Actions workflow for backend tests, frontend builds, and linting.

## Project Structure

```text
LabFlow/
├── .github/
│   └── workflows/
│       └── ci.yml
├── backend/
│   ├── analytics.py
│   ├── database.py
│   ├── export_analytics.py
│   ├── import_measurements.py
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   ├── requirements.txt
│   └── tests/
│       └── test_experiments.py
├── frontend/
│   ├── src/
│   │   ├── Analytics.tsx
│   │   ├── App.tsx
│   │   ├── Workbench.tsx
│   │   └── api.ts
│   └── package.json
├── database/
│   └── schema.sql
├── data/
│   ├── instrument_readings.csv
│   ├── experiments_export.csv
│   ├── measurements_export.csv
│   └── gold_experiment_summary.csv
├── docs/
└── README.md
```

Some files and generated datasets are created during the corresponding implementation steps.

## Getting Started

### Prerequisites

- Python 3.12 or a compatible version
- Node.js and npm
- PostgreSQL
- Git
- Databricks workspace (for analytics pipeline development)

### 1. Clone the Repository

```bash
git clone https://github.com/santhiya-2000/LabFlow.git
cd LabFlow
```

### 2. Configure the Backend

```bash
cd backend

python3 -m venv .venv
source .venv/bin/activate

python -m pip install -r requirements.txt
```

Create a local `.env` file:

```dotenv
DATABASE_URL=postgresql+psycopg://YOUR_USER@localhost:5432/labflow_db
```

Ensure that `.env` is excluded from Git.

If using `.env`, install `python-dotenv` and configure the application to load it, or export `DATABASE_URL` directly before running the server.

### 3. Initialize PostgreSQL

Create the database:

```bash
createdb labflow_db
```

From the repository root, apply the schema:

```bash
psql -d labflow_db -f database/schema.sql
```

Make sure the schema includes both the experiments and measurements tables.

### 4. Start FastAPI

From `backend/`:

```bash
export DATABASE_URL="postgresql+psycopg://YOUR_USER@localhost:5432/labflow_db"

uvicorn main:app --reload
```

Backend: http://127.0.0.1:8000

Swagger API documentation: http://127.0.0.1:8000/docs

### 5. Start React

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173

Experiment Workbench: http://localhost:5173/experiments

Analytics Dashboard: http://localhost:5173/analytics

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API health message |
| POST | `/experiments` | Create an experiment |
| GET | `/experiments` | Retrieve experiments |
| GET | `/experiments/{id}` | Retrieve a specific experiment |
| PUT | `/experiments/{id}` | Update an experiment |
| DELETE | `/experiments/{id}` | Delete an experiment |
| GET | `/analytics/summary` | Retrieve processed analytical metrics |

### Example Experiment Request

```json
{
  "name": "Antibody Stability Test",
  "scientist": "Researcher A",
  "sample_id": "AB-001",
  "temperature_c": 25,
  "duration_hours": 24
}
```

## Data Pipeline Execution

### Import Measurements

From `backend/`:

```bash
python import_measurements.py
```

The importer expects valid experiment IDs to exist in PostgreSQL.

**Current limitation:** The importer does not yet prevent duplicate inserts if executed repeatedly.

### Export Data for Databricks

```bash
python export_analytics.py
```

Upload the generated CSVs to Databricks as Bronze tables.

Execute the Silver and Gold transformations through the Databricks notebook or configured Lakeflow Job.

### Refresh the Analytics Dashboard

Export the Gold summary table to:

```text
data/gold_experiment_summary.csv
```

The FastAPI analytics endpoint reads this snapshot and returns JSON to the React dashboard.

The dashboard does not currently query Databricks directly or refresh automatically when PostgreSQL changes.

## Automated Testing

Run backend tests:

```bash
cd backend
python -m pytest tests/ -v
```

Run frontend checks:

```bash
cd frontend
npm run build
npm run lint
```

GitHub Actions is configured to run these checks on pushes and pull requests targeting `main`, once the workflow is committed.

## Design Decisions

**PostgreSQL for transactional data:** Provides relational constraints and durable storage for experiments and measurements.

**FastAPI for services:** Provides request validation, documented REST endpoints, and integration with Python data-processing tools.

**React and TypeScript for the interface:** Supports reusable components, typed API contracts, and interactive user workflows.

**Databricks for analytical processing:** Organizes source ingestion, data cleaning, and reporting transformations through Bronze, Silver, and Gold layers.

**Separate experiment and measurement tables:** Models one-to-many relationships and reduces redundant experiment information.

**Mocked database tests:** Allow API behavior to be tested without modifying real experiment records.

## Current Limitations and Roadmap

- Add authentication and role-based authorization.
- Introduce experiment audit trails and soft deletion.
- Add database migrations with Alembic.
- Make ingestion idempotent and track processing batches.
- Preserve invalid measurements in a quarantine table.
- Automate PostgreSQL-to-Databricks ingestion.
- Replace manual Gold CSV exports with secure analytics integration.
- Add PostgreSQL integration tests.
- Add structured logging, monitoring, and deployment configuration.
- Containerize services with Docker and Docker Compose.

## Scientific Data Principles

LabFlow is being developed with FAIR principles in mind:

- **Findable:** Experiments have unique identifiers and searchable metadata.
- **Accessible:** Structured APIs expose application data.
- **Interoperable:** Relational schemas, JSON, CSV, and standardized data-processing technologies support integration.
- **Reusable:** Experiment metadata, measurement units, and analytical transformations provide a foundation for reproducible workflows.

These features represent initial FAIR-aligned design practices, not a claim of full FAIR compliance.

## Project Status

**Active development — educational scientific data engineering prototype.**

LabFlow uses synthetic scientific data and is not intended for clinical decisions, regulated laboratory operations, or production scientific recordkeeping without additional validation, security, and governance controls.

## Author

Santhiya Venkatesh
Aimen Ahmad
Fariba Rahimi

[GitHub — LabFlow](https://github.com/santhiya-2000/LabFlow)
