# Air Quality Classification System (AirIoT)

A machine-learning project that reads environmental **sensor data** (PM2.5, PM10,
temperature, humidity) and classifies the air quality into three categories:

> **Good · Moderate · Poor**

It trains and compares three algorithms — **Logistic Regression, Decision Tree,
Random Forest** — and identifies the most accurate one. Built on the open-access
**AirIoT** dataset (IEEE DataPort). Includes a **Streamlit** dashboard.

---

## Algorithms

**Classification** (predict Good / Moderate / Poor):
- **Logistic Regression** — linear, probabilistic baseline.
- **Decision Tree** — learns human-readable threshold rules; very interpretable.
- **Random Forest** — ensemble of trees via majority voting; highest accuracy, noise-robust.
- **K-Nearest Neighbors (KNN)** — classifies by the majority label of the nearest readings.

**Regression** (estimate the PM2.5 value from PM10 + temperature + humidity — useful for sensor gap-filling):
- **Linear Regression** and **Random Forest Regressor**, scored with R², MAE, and RMSE.

The system also reports a **per-location accuracy breakdown** across the sensor nodes.

## Air-quality labels (from PM2.5)

| PM2.5 (µg/m³) | Air Quality |
|---------------|-------------|
| ≤ 50          | Good        |
| 51 – 100      | Moderate    |
| > 100         | Poor        |

---

## Project structure

```
air_quality_iot_project/
├── app.py                       # Streamlit GUI (run this)
├── aqi_pipeline.py              # data prep + train/compare LR, DT, RF
├── air_quality_analysis.py      # generates the 8 report graphs + statistics
├── requirements.txt
├── README.md
├── data/
│   └── 20.csv                   # AirIoT sensor node #20 (included)
└── outputs/                     # created by the analysis script
    ├── figures/                 # the 8 report graphs
    ├── statistics_ungrouped.csv
    ├── statistics_grouped_pm25.csv
    ├── model_comparison.csv
    └── results_summary.json
```

---

## Using all 50 AirIoT location files

The project loads **every `.csv` file in the `data/` folder** automatically and pools them.
To train on all 50 locations:

1. Download the full AirIoT dataset, unzip it, and copy all 50 CSV files
   (`01.csv` … `50.csv`) into the `data/` folder (replacing or alongside `20.csv`).
2. Run the app or the analysis script as usual — no code changes needed.

The loader handles the two different AirIoT column layouts automatically based on the
file number:

| Files | field1 | field2 | field3 | field4 |
|-------|--------|--------|--------|--------|
| 01–11 | Temperature | Humidity | PM2.5 | PM10 |
| 12–50 | PM10 | PM2.5 | Humidity | Temperature |

Each file is cleaned and resampled to hourly values, tagged with its location number,
and then all locations are combined into one training set.

**Notes for the full dataset:**
- The files are large (~20 MB each). The loader processes them **one at a time** to keep
  memory low, but reading all 50 still takes a minute or two on first run.
- In the Streamlit app the result is cached, so it only loads once per session.
- If you add or remove files, restart the app to refresh the cache.

---

## Run Commands

### 1. Backend (FastAPI)
```powershell
# From the project root
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r backend/requirements.txt
uvicorn backend.main:app --reload --port 8000
```

### 2. Frontend (React + Vite)
```bash
# From the project root
cd frontend
npm install
npm run dev
```

---

## New: split backend/frontend

The repository has been reorganized:

- Backend: `backend/` contains `main.py` (FastAPI), `services/aqi_pipeline.py`, and the original Streamlit app as `app_streamlit.py`.
- Frontend: `frontend/` contains a Vite + React scaffold. It talks to the backend at `http://localhost:8000/api/*`.
- Data: keep your CSVs in `data/` (the backend expects them here).

Quick run (backend):

```bash
python -m venv .venv
# Windows PowerShell
.venv\Scripts\Activate.ps1
pip install -r backend/requirements.txt
uvicorn backend.main:app --reload --port 8000
```

Quick run (frontend):

```bash
cd frontend
npm install
npm run dev
```

Notes:
- I copied the original Python files into `backend/` and preserved the originals in the repository root as a backup.
- The backend `services/aqi_pipeline.py` keeps the exported function names used across scripts; implementations that rely on local paths may need small path fixes (I preserved interfaces).


### GUI tabs
- **Predict** — enter PM2.5, PM10, temperature, humidity → get Good/Moderate/Poor (with confidence). Pick any of the four models.
- **Overview** — dataset summary (incl. number of sensor locations), category distribution, descriptive statistics.
- **Explore** — PM2.5 histogram, correlation heatmap, Temperature-vs-PM2.5 and Humidity-vs-PM10 scatter plots.
- **Classifiers** — comparison table (LR, DT, RF, KNN), accuracy bar chart, confusion matrix for the best model, and feature importance.
- **Regression** — PM2.5-estimation metrics (R²/MAE/RMSE) and a predicted-vs-actual plot.
- **Per-Location** — accuracy of the best classifier broken down by sensor node.

## The 8 report graphs (in `outputs/figures/`)
1. Air Quality Distribution  2. PM2.5 Histogram  3. Temperature vs PM2.5  4. Humidity vs PM10
5. Accuracy Comparison (LR, DT, RF, KNN)  6. Confusion Matrix (best model)
7. Per-Location Accuracy  8. PM2.5 Regression (predicted vs actual)

---

## Notes

- **Why is accuracy so high (~100% for the trees)?** The category is defined by PM2.5,
  which is also a model input, so a tree splits perfectly on the PM2.5 thresholds. This is
  expected for a sensor-driven classifier — the system reliably turns readings into a label.
- **CO / NO₂** are not recorded in this AirIoT file; only PM2.5, PM10, temperature, humidity
  are available. To use them, add a dataset that has them and extend `FEATURES` in `aqi_pipeline.py`.
- **Dataset note:** `data/20.csv` is node #20. For AirIoT files 12–50 the columns are
  `field1=PM10, field2=PM2.5, field3=Humidity, field4=Temperature` (used correctly here).
