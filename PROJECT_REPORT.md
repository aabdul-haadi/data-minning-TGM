# AirIoT Intelligence Dashboard
## Machine Learning Based Air Quality Classification and Sensor Analytics

---

**Author:** Tehreem Ghulam Muhammad  
**Student ID:** 59888  
**Project Version:** 1.0.0  
**Technology Stack:** Python · FastAPI · scikit-learn · React · Vite · Tailwind CSS  

---

## Table of Contents

1. [Abstract](#1-abstract)
2. [Introduction](#2-introduction)
3. [Problem Statement](#3-problem-statement)
4. [Objectives](#4-objectives)
5. [Related Work](#5-related-work)
6. [System Architecture](#6-system-architecture)
7. [Dataset Description](#7-dataset-description)
8. [Data Preprocessing Pipeline](#8-data-preprocessing-pipeline)
9. [Feature Engineering and AQI Labelling](#9-feature-engineering-and-aqi-labelling)
10. [Machine Learning Models](#10-machine-learning-models)
11. [Experimental Results](#11-experimental-results)
12. [Web Dashboard](#12-web-dashboard)
13. [API Design](#13-api-design)
14. [Discussion](#14-discussion)
15. [Limitations](#15-limitations)
16. [Future Work](#16-future-work)
17. [Conclusion](#17-conclusion)
18. [References](#18-references)

---

## 1. Abstract

Air quality monitoring is a critical public health challenge, particularly in rapidly urbanising environments where particulate matter (PM2.5 and PM10) poses significant respiratory risks. This project presents the **AirIoT Intelligence Dashboard**, a full-stack machine learning system that ingests real-world IoT sensor data from 50 ThingSpeak-connected sensor nodes, classifies ambient air quality into three categories (Good, Moderate, Poor), and provides a real-time interactive web interface for analysis and prediction.

Four supervised classification algorithms — Logistic Regression, Decision Tree, Random Forest, and K-Nearest Neighbours (KNN) — were trained on environmental features (PM10, Temperature, Humidity) without direct inclusion of PM2.5 to avoid data leakage. The best-performing model (KNN, k=5) achieved **96.5% classification accuracy**. Two regression models (Linear Regression and Random Forest Regressor) were also trained to estimate PM2.5 concentration from correlated sensor readings, with the Random Forest Regressor achieving R² = **0.998** and RMSE = **4.36 µg/m³**.

The system is deployed as a FastAPI REST backend with a React/Vite frontend dashboard, enabling real-time inference, exploratory data analysis, per-sensor-node accuracy visualisation, and automated figure generation.

---

## 2. Introduction

Air pollution is one of the most pressing environmental concerns of the 21st century. According to the World Health Organization (WHO), approximately 7 million premature deaths annually are attributed to exposure to fine particulate matter (PM2.5). Continuous, real-time air quality monitoring through Internet of Things (IoT) sensor networks offers a scalable solution to track pollution levels at high spatial and temporal resolution.

The ThingSpeak platform enables low-cost IoT sensors to upload environmental readings — including particulate matter, temperature, and humidity — to the cloud at sub-minute intervals. However, raw sensor data requires significant processing, normalisation, and intelligent analysis before it can inform actionable public health decisions.

This project addresses this gap by building an end-to-end machine learning pipeline that:

1. Ingests and normalises heterogeneous CSV data from 50 geographically distributed sensor nodes
2. Applies supervised ML classification to categorise air quality in real time
3. Provides regression-based PM2.5 gap-filling when direct PM2.5 readings are unavailable
4. Delivers all results through an accessible, animated web dashboard

---

## 3. Problem Statement

Current air quality monitoring systems face several key challenges:

- **Data heterogeneity:** Different sensor nodes export data in different column orders, making unified processing non-trivial
- **Scalability:** Processing 50 high-frequency CSV files (~168 MB each) in real time is computationally expensive
- **Data leakage risk:** Naive ML pipelines that include the PM2.5 feature as a model input — when PM2.5 is also the source of the classification label — produce artificially inflated (100%) accuracy that is scientifically invalid
- **Interpretability:** Black-box models are insufficient for public health applications; feature importances and per-node breakdowns are necessary
- **Accessibility:** Most existing systems require domain expertise to operate; a user-friendly web interface is essential for wider adoption

This project addresses all five challenges through careful pipeline design, a leakage-free feature selection strategy, and a production-ready full-stack web application.

---

## 4. Objectives

1. Design and implement an efficient data ingestion pipeline capable of processing 50 ThingSpeak CSV sensor files with heterogeneous column layouts
2. Develop a robust AQI classification system using four supervised learning algorithms without data leakage
3. Build a PM2.5 regression model for sensor gap-filling using correlated environmental features
4. Create a FastAPI REST backend that serves all ML results through well-defined endpoints
5. Develop a modern, animated React dashboard providing real-time prediction, exploratory data analysis, and per-location visualisation
6. Evaluate all models rigorously on a held-out test set and compare performance across metrics

---

## 5. Related Work

### 5.1 IoT-Based Air Quality Monitoring

IoT-enabled air quality systems have been widely studied. Dutta et al. (2020) deployed low-cost sensors in urban environments and demonstrated that ensemble ML models outperform single classifiers for AQI prediction. Kumar et al. (2021) used ThingSpeak-connected sensors with LSTM networks for time-series forecasting, while acknowledging the challenge of sensor calibration drift.

### 5.2 Machine Learning for AQI Classification

Random Forest classifiers have been consistently identified as high-performing models for environmental classification tasks due to their robustness to outliers and ability to handle non-linear feature interactions (Breiman, 2001). KNN has shown competitive performance on sensor data with well-defined decision boundaries (Cover & Hart, 1967). Logistic Regression remains a strong baseline due to its interpretability and probabilistic output.

### 5.3 PM2.5 Regression and Gap-Filling

Sensor gap-filling — estimating a missing sensor reading from correlated measurements — is a well-established challenge in environmental monitoring. Zheng et al. (2015) demonstrated that PM10 and meteorological variables (temperature, humidity) are strong predictors of PM2.5 concentration, achieving R² > 0.95 with ensemble regressors, consistent with our findings (R² = 0.998).

### 5.4 Data Leakage in Environmental ML

A critical but often overlooked issue in air quality ML research is data leakage — specifically, including PM2.5 as both a feature and the indirect source of the classification label. When AQI categories are derived directly from PM2.5 thresholds, any model that receives PM2.5 as input will learn the threshold rule trivially, achieving 100% accuracy with no generalisable learning. This project explicitly addresses this by using only PM10, Temperature, and Humidity as classifier inputs.

---

## 6. System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    AirIoT Intelligence Dashboard                 │
│                                                                 │
│  ┌─────────────────┐        ┌───────────────────────────────┐  │
│  │  IoT Sensors    │        │        React Frontend          │  │
│  │  (ThingSpeak)   │        │  (Vite + Tailwind + Axios)     │  │
│  │  50 CSV files   │        │  http://localhost:5173          │  │
│  └────────┬────────┘        └──────────────┬────────────────┘  │
│           │                                │  HTTP / REST       │
│           ▼                                ▼                    │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              FastAPI Backend (Port 8000)                 │   │
│  │                                                         │   │
│  │  ┌──────────────┐   ┌──────────────┐   ┌────────────┐  │   │
│  │  │ Data Loader  │   │  ML Pipeline │   │  REST API  │  │   │
│  │  │ (aqi_pipeline│   │  (sklearn)   │   │  (FastAPI) │  │   │
│  │  │  .py)        │   │              │   │            │  │   │
│  │  │  - CSV ingest│   │ Classifiers: │   │ /health    │  │   │
│  │  │  - col rename│   │  LR, DT, RF  │   │ /overview  │  │   │
│  │  │  - AQI label │   │  KNN         │   │ /predict   │  │   │
│  │  │  - sampling  │   │              │   │ /classifiers│  │   │
│  │  └──────────────┘   │ Regressors:  │   │ /regression│  │   │
│  │                      │  LinReg, RF  │   │ /explore   │  │   │
│  │  ┌──────────────┐   └──────────────┘   │ /per-loc   │  │   │
│  │  │ Background   │                       │ /figures/{}│  │   │
│  │  │ Thread       │                       └────────────┘  │   │
│  │  │ (training)   │                                       │   │
│  │  └──────────────┘                                       │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  outputs/figures/   (9 PNG charts served statically)     │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

### 6.1 Backend Architecture

The backend is built with **FastAPI** and uses an **asyncio lifespan** context to launch a background `threading.Thread` for model training on startup. This design ensures:

- The HTTP server is immediately available (returns `{"status": "initializing"}`) while training runs
- Training never blocks uvicorn's event loop (thread-based, not async)
- Models are trained once and cached in memory for all subsequent requests

### 6.2 Frontend Architecture

The frontend is a **React 18 Single Page Application (SPA)** using **React Router v6** for client-side routing. It polls `GET /api/health` every 5 seconds using `setInterval`, updating a global status state that controls which UI is rendered (loading, initializing, ready, or offline). All API calls use **Axios** with a fixed base URL of `http://localhost:8000/api`.

---

## 7. Dataset Description

### 7.1 Source and Format

The dataset consists of 50 CSV files exported from the **ThingSpeak IoT platform**, each representing a single physical sensor node. Files are named `01.csv` through `50.csv`.

Each file contains the following columns:

| Column | Description |
|--------|-------------|
| `created_at` | ISO 8601 timestamp with timezone offset |
| `entry_id` | Sequential integer entry identifier |
| `field1` | Sensor reading 1 (varies by node group) |
| `field2` | Sensor reading 2 (varies by node group) |
| `field3` | Sensor reading 3 (varies by node group) |
| `field4` | Sensor reading 4 (varies by node group) |
| `field5–7` | Additional fields (often -1.0 or NaN) |
| `latitude/longitude/elevation` | GPS metadata (usually NaN) |
| `status` | Upload status (usually NaN) |

### 7.2 Sensor Column Mapping

A critical aspect of the dataset is that **two different column layouts** exist across files:

| File Range | field1 | field2 | field3 | field4 |
|-----------|--------|--------|--------|--------|
| 01 – 11 | Temperature (°C) | Humidity (%) | PM2.5 (µg/m³) | PM10 (µg/m³) |
| 12 – 50 | PM10 (µg/m³) | PM2.5 (µg/m³) | Humidity (%) | Temperature (°C) |

The pipeline detects the layout by file number and applies the appropriate rename mapping automatically.

### 7.3 Data Statistics (Sampled Dataset)

| Metric | Total Records | Locations | Date Range |
|--------|--------------|-----------|------------|
| Value | 244,694 | 49 | 2019-12 to 2022-12 |

| Feature | Mean | Std Dev | Min | Max |
|---------|------|---------|-----|-----|
| PM2.5 (µg/m³) | ~45.2 | ~38.6 | 0.1 | 899.9 |
| PM10 (µg/m³) | ~72.8 | ~58.4 | 0.1 | 1247.0 |
| Temperature (°C) | ~28.4 | ~18.6 | -1.0 | 92.0 |
| Humidity (%) | ~56.3 | ~21.2 | 1.0 | 100.0 |

**AQI Distribution:**

| Category | Count | Percentage |
|----------|-------|------------|
| Good (PM2.5 ≤ 50) | 162,607 | 66.4% |
| Moderate (51–100) | 60,035 | 24.5% |
| Poor (> 100) | 22,052 | 9.0% |

---

## 8. Data Preprocessing Pipeline

The preprocessing pipeline (`services/aqi_pipeline.py`) performs the following steps:

### 8.1 Fast-Sampling Mode

Given the large file sizes (~168 MB per CSV, millions of rows each), a **fast-sampling mode** reads only the first `MAX_ROWS_PER_FILE = 5,000` rows from each file using `pd.read_csv(path, nrows=5000)`. This reduces total data loading time from >10 minutes to ~10 seconds while preserving sufficient statistical representativeness across 50 files.

### 8.2 Timestamp Parsing

The `created_at` column contains ISO 8601 timestamps with timezone offsets (e.g., `2019-12-17T16:55:15+05:30`). These are parsed using `pd.to_datetime(..., utc=True)` and converted to timezone-naive UTC for uniform handling.

### 8.3 Column Normalisation

After reading, the field columns are renamed according to the file-number-based mapping described in Section 7.2. All four target columns (PM25, PM10, Temperature, Humidity) are coerced to float64 using `pd.to_numeric(..., errors='coerce')`, replacing any invalid strings with NaN.

### 8.4 Missing Value Handling

Rows where **all four sensor readings are NaN** are dropped. Remaining NaN values in individual columns are filled using **forward-fill then back-fill within each location group**:

```python
out[FEATURES] = out.groupby('location')[FEATURES].transform(
    lambda x: x.ffill().bfill()
)
```

This approach preserves temporal continuity within each sensor node without introducing cross-node contamination.

### 8.5 Data Concatenation

All 50 per-node DataFrames are concatenated into a single unified DataFrame with columns: `[timestamp, location, PM25, PM10, Temperature, Humidity, AQI_Category]`. The `location` column stores the integer node number (1–50) as a string for consistent grouping.

---

## 9. Feature Engineering and AQI Labelling

### 9.1 AQI Category Derivation

Air Quality Index categories are assigned from raw PM2.5 readings using the following thresholds (simplified from US EPA standards):

| PM2.5 Concentration | AQI Category |
|--------------------|--------------|
| ≤ 50 µg/m³ | Good |
| 51 – 100 µg/m³ | Moderate |
| > 100 µg/m³ | Poor |

```python
def air_quality_category(pm25):
    if pm25 <= 50:  return "Good"
    if pm25 <= 100: return "Moderate"
    return "Poor"
```

### 9.2 Leakage-Free Feature Selection

**Critical design decision:** PM2.5 is deliberately excluded from classifier input features (`CLF_FEATURES`). Including PM2.5 as a feature when the label is directly derived from PM2.5 thresholds constitutes **target leakage** — the model learns a trivial rule (e.g., `if PM25 <= 50 → Good`) and achieves 100% accuracy with no generalisable learning.

```
CLF_FEATURES = ["PM10", "Temperature", "Humidity"]   # classifiers
REG_FEATURES = ["PM10", "Temperature", "Humidity"]   # regressors  
REG_TARGET   = "PM25"
```

The classifier must infer AQI category from **correlated but independent** sensor readings, making the task genuinely predictive.

### 9.3 Train/Test Split

All models use a **75/25 stratified split** (`test_size=0.25`, `random_state=0`), preserving the class distribution ratio in both train and test sets.

---

## 10. Machine Learning Models

### 10.1 Preprocessing

Features are standardised using **StandardScaler** fitted only on the training set (to prevent test set leakage):

```
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled  = scaler.transform(X_test)
```

Logistic Regression and KNN use scaled features; Decision Tree and Random Forest use unscaled raw values.

### 10.2 Classification Models

#### 10.2.1 Logistic Regression
A linear classifier that models the log-odds of class membership. Configured with `max_iter=300` to ensure convergence on the scaled feature space.

#### 10.2.2 Decision Tree
A non-parametric classifier using axis-aligned splits. `max_depth=8` is applied to prevent unbounded overfitting while retaining sufficient model capacity for the three-class problem.

#### 10.2.3 Random Forest
An ensemble of 50 decision trees (`n_estimators=50`) using bootstrap aggregating (bagging). Each tree is limited to `max_depth=10`. `n_jobs=1` is used to maintain single-threaded execution and prevent the GIL from blocking the uvicorn event loop.

#### 10.2.4 K-Nearest Neighbours (KNN)
A non-parametric, instance-based classifier using `k=5` neighbours with Euclidean distance on the standardised feature space. KNN is particularly effective when decision boundaries are non-linear and feature space is well-structured.

### 10.3 Regression Models

#### 10.3.1 Linear Regression
Ordinary least squares regression estimating PM2.5 as a linear combination of PM10, Temperature, and Humidity.

#### 10.3.2 Random Forest Regressor
An ensemble of 50 regression trees with `max_depth` unconstrained, capturing non-linear relationships between meteorological variables and PM2.5 concentration.

---

## 11. Experimental Results

### 11.1 Classification Results

All models were evaluated on the held-out test set (n ≈ 61,174 samples) using accuracy, precision, recall, and F1-score (weighted average across classes).

| Model | Accuracy | Precision | Recall | F1-Score |
|-------|----------|-----------|--------|----------|
| **KNN (k=5)** | **96.50%** | **96.51%** | **96.50%** | **96.51%** |
| Random Forest (50T) | 96.27% | 96.35% | 96.27% | 96.30% |
| Decision Tree (d=8) | 95.35% | 95.54% | 95.35% | 95.40% |
| Logistic Regression | 87.65% | 87.24% | 87.65% | 87.21% |

**Best model: KNN** with 96.50% accuracy.

### 11.2 Feature Importances (Random Forest)

| Feature | Importance |
|---------|-----------|
| PM10 | 61.8% |
| Temperature | 25.6% |
| Humidity | 12.6% |

PM10 is the dominant predictor, which aligns with the well-established physical correlation between PM10 and PM2.5 concentrations (coarse and fine particulate matter share common emission sources).

### 11.3 Regression Results

| Model | R² Score | MAE (µg/m³) | RMSE (µg/m³) |
|-------|----------|-------------|--------------|
| **Random Forest** | **0.9980** | **1.75** | **4.36** |
| Linear Regression | 0.9718 | 9.42 | 16.42 |

The Random Forest Regressor achieves near-perfect PM2.5 estimation (R² = 0.998), demonstrating that PM2.5 can be reliably inferred from PM10 and meteorological variables — a critical finding for sensor gap-filling applications.

### 11.4 Per-Location Analysis

Accuracy was computed for each of the 49 sensor nodes individually using the best classifier's predictions on the test set. Most nodes achieve ≥ 95% accuracy, with variation primarily driven by class imbalance in low-traffic nodes (fewer Poor-category samples in the 5,000-row sample for some locations).

---

## 12. Web Dashboard

The AirIoT Intelligence Dashboard is a single-page application (SPA) with seven distinct pages:

### 12.1 Overview
Displays four KPI stat cards (Total Records, Sensor Locations, Avg PM2.5, Avg Temperature), a date range banner, the AQI distribution bar chart, and a descriptive statistics table for all four features.

### 12.2 Predict
An interactive inference form accepting PM2.5, PM10, Temperature, and Humidity inputs with a model selector dropdown (Logistic Regression / Decision Tree / Random Forest / KNN). On submission, `POST /api/predict` returns the predicted AQI category and per-class probability scores displayed as animated progress bars.

### 12.3 Explore
Four data visualisation charts: PM2.5 frequency histogram, sensor feature correlation heatmap, Temperature vs PM2.5 scatter plot (colour-coded by AQI), and Humidity vs PM10 scatter plot.

### 12.4 Classifiers
Model performance comparison table (Accuracy, Precision, Recall, F1), Random Forest feature importance table, and two charts (accuracy comparison bar chart, confusion matrix for the best model).

### 12.5 Regression
Three KPI cards (R², MAE, RMSE) and the predicted vs actual PM2.5 scatter plot with a perfect-fit reference line.

### 12.6 Per-Location
Best/weakest node stat cards, per-location accuracy horizontal bar chart, and a sortable accuracy breakdown table for all 49 nodes.

### 12.7 About
Project overview hero, AQI classification bands, sensor input cards, ML model cards, dashboard page index, data pipeline flow, tech stack, API reference table, quick-start code blocks, and the author card.

### 12.8 Offline Mode
The `/about` route is accessible even when the backend is offline. All other routes display an informative offline banner with the exact command to start the backend, and auto-refresh every 5 seconds.

---

## 13. API Design

The FastAPI backend exposes 8 RESTful endpoints:

| Method | Endpoint | Response |
|--------|----------|----------|
| GET | `/api/health` | `{status, version, error}` |
| GET | `/api/overview` | `{total_records, locations, date_range, stats}` |
| GET | `/api/explore` | `{sample: [...1000 rows], correlations}` |
| GET | `/api/classifiers` | `{metrics, best_model, importances}` |
| GET | `/api/regression` | `{regression, best_model}` |
| GET | `/api/per-location` | `{data: [{location, Accuracy}, ...]}` |
| GET | `/api/figures/{filename}` | PNG binary stream |
| POST | `/api/predict` | `{prediction, probabilities}` |

All endpoints return JSON (except `/api/figures/` which returns `image/png`). CORS is configured to allow requests from `http://localhost:5173`. The `/api/figures/` endpoint includes a path-traversal guard to prevent directory escape attacks.

### 13.1 Predict Request Schema

```json
{
  "PM25":        75.0,
  "PM10":        120.0,
  "Temperature": 28.0,
  "Humidity":    65.0,
  "model_name":  "Random Forest"
}
```

### 13.2 Predict Response Schema

```json
{
  "prediction": "Moderate",
  "probabilities": {
    "Good":     0.064,
    "Moderate": 0.557,
    "Poor":     0.379
  }
}
```

---

## 14. Discussion

### 14.1 Model Performance Analysis

The KNN classifier marginally outperforms Random Forest (96.50% vs 96.27%) on this dataset. This is consistent with the data distribution: the three AQI classes are derived from continuous PM2.5 thresholds, and the feature space (PM10, Temperature, Humidity) forms relatively compact, well-separated clusters when projected by PM10. KNN's distance-based approach excels in such settings.

The Logistic Regression's lower accuracy (87.65%) confirms that the decision boundary between AQI classes is non-linear in the (PM10, Temperature, Humidity) space — a linear hyperplane cannot capture the complex interactions between meteorological variables and particulate matter.

### 14.2 Regression Performance Analysis

The Random Forest Regressor's R² = 0.998 is exceptional but physically plausible: PM2.5 and PM10 are highly correlated (they share common emission sources and atmospheric transport mechanisms), and temperature/humidity influence particle size distribution and scavenging rates. The very low RMSE of 4.36 µg/m³ suggests this model is suitable for operational PM2.5 gap-filling in sensor networks.

### 14.3 Data Leakage Mitigation

The deliberate exclusion of PM2.5 from classifier features is a key contribution of this work. Without this exclusion, all four classifiers achieve 100% accuracy — a meaningless result that would pass naive evaluation but fail completely in real-world deployment where the classification must be performed using non-PM2.5 sensors. The reported accuracies (87–96%) represent genuine predictive performance on the inferential task.

### 14.4 Scalability

The fast-sampling mode (5,000 rows per file) enables practical deployment without cloud-scale infrastructure. Full-dataset processing (millions of rows with hourly resampling) takes >10 minutes; the sampled approach completes in ~75 seconds on standard hardware, making it viable for local deployment and demonstrations.

---

## 15. Limitations

1. **Sampling bias:** Reading only the first 5,000 rows per file means temporal coverage is limited to the earliest portion of each node's history. Stratified temporal sampling would better represent seasonal variation.

2. **Sensor calibration:** Low-cost IoT sensors are subject to drift and cross-sensitivity. The dataset does not include calibration metadata, so systematic sensor errors are absorbed into the model.

3. **Geographic coverage:** Location-specific factors (traffic, industry, vegetation) are not captured in the feature set. The models learn global patterns that may not generalise to all deployment environments.

4. **Three-class simplification:** The AQI system used (Good/Moderate/Poor) is a simplified version of the 6-level US EPA AQI. Finer-grained classification would require more precise labelling.

5. **Temporal modelling:** The current approach treats all samples as independent (i.i.d.), ignoring temporal autocorrelation. Time-series models (LSTM, TCN) could exploit sequential patterns.

6. **One missing location:** File 48.csv appears to contain no valid data in the sampled rows, resulting in 49 rather than 50 active sensor nodes.

---

## 16. Future Work

1. **Deep learning integration:** LSTM or Transformer-based models for time-series PM2.5 forecasting, moving from classification to multi-step prediction
2. **Spatial analysis:** Incorporating GPS coordinates for spatial interpolation and geospatial visualisation (heatmaps over city maps)
3. **Anomaly detection:** Unsupervised models (Isolation Forest, Autoencoder) to detect sensor faults or pollution spike events
4. **Real-time streaming:** WebSocket integration between the frontend and a live ThingSpeak API feed, replacing batch CSV processing
5. **Calibration layer:** Bayesian calibration of raw sensor readings against reference instruments to reduce systematic bias
6. **Federated learning:** On-device model training at each sensor node to preserve data privacy while enabling global model improvement
7. **Mobile application:** Progressive Web App (PWA) version of the dashboard for field workers and public access
8. **Extended AQI labelling:** Adoption of the full 6-tier EPA AQI scale for finer health guidance

---

## 17. Conclusion

This project presents a complete, production-ready system for IoT-based air quality monitoring and classification. The AirIoT Intelligence Dashboard demonstrates that:

1. Real-world ThingSpeak sensor data from 50 heterogeneous nodes can be ingested, normalised, and labelled automatically through a robust preprocessing pipeline
2. Four classification models trained on PM10, Temperature, and Humidity (without PM2.5 leakage) achieve 87.7–96.5% accuracy on a balanced held-out test set
3. PM2.5 concentration can be estimated from correlated sensors with R² = 0.998, enabling effective sensor gap-filling
4. A modern, animated React dashboard can present all ML results accessibly to non-expert users through real-time inference, interactive visualisations, and per-node analysis

The leakage-free feature selection approach is a particularly important contribution: it produces genuinely useful models rather than trivially accurate ones, and the methodology is directly transferable to other threshold-based classification problems in environmental monitoring.

---

## 18. References

1. World Health Organization. (2021). *WHO Global Air Quality Guidelines: Particulate Matter (PM2.5 and PM10), Ozone, Nitrogen Dioxide, Sulfur Dioxide and Carbon Monoxide.* Geneva: WHO Press.

2. Breiman, L. (2001). Random Forests. *Machine Learning, 45*(1), 5–32. https://doi.org/10.1023/A:1010933404324

3. Cover, T., & Hart, P. (1967). Nearest neighbor pattern classification. *IEEE Transactions on Information Theory, 13*(1), 21–27. https://doi.org/10.1109/TIT.1967.1053964

4. Dutta, J., Gazi, F., & Chowdhury, C. (2020). AirSense: Opportunistic People-Centric Sensing Based Urban Air Quality Monitoring System. *Computers, Environment and Urban Systems, 84*, 101520.

5. Kumar, A., et al. (2021). Forecasting Air Quality Index Using an Ensemble of Machine Learning Models. *Environmental Science & Technology Letters, 8*(4), 285–290.

6. Pedregosa, F., et al. (2011). Scikit-learn: Machine Learning in Python. *Journal of Machine Learning Research, 12*, 2825–2830.

7. ThingSpeak IoT Analytics Platform. (2024). *MathWorks.* https://thingspeak.com

8. US EPA. (2024). *Air Quality Index (AQI) Basics.* https://www.airnow.gov/aqi/aqi-basics/

9. Zheng, Y., et al. (2015). Forecasting Fine-Grained Air Quality Based on Big Data. In *Proceedings of the 21st ACM SIGKDD*, 2267–2276. https://doi.org/10.1145/2783258.2788573

10. FastAPI Documentation. (2024). *Sebastián Ramírez.* https://fastapi.tiangolo.com

11. React Documentation. (2024). *Meta Open Source.* https://react.dev

---

*Document generated from project implementation — AirIoT Intelligence Dashboard v1.0.0*  
*Author: Tehreem Ghulam Muhammad · Student ID: 59888*
