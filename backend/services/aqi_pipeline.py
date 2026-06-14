"""
aqi_pipeline.py  — Core ML pipeline for the AirIoT dashboard.

Two loading modes are provided:
  load_and_prepare(fast=True)   → samples up to MAX_ROWS_PER_FILE rows per CSV
                                  (used by the FastAPI server — fast startup)
  load_and_prepare(fast=False)  → reads every row + hourly resampling
                                  (used by air_quality_analysis.py for figures)
"""
import os, re
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression, LinearRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import (accuracy_score, precision_score, recall_score,
                             f1_score, r2_score, mean_absolute_error,
                             mean_squared_error)

# sklearn ≥1.4 exposes root_mean_squared_error; fall back for older installs
try:
    from sklearn.metrics import root_mean_squared_error as _rmse_fn
except ImportError:
    import math as _math
    def _rmse_fn(y_true, y_pred):
        return _math.sqrt(mean_squared_error(y_true, y_pred))

# ── Constants ─────────────────────────────────────────────────────────────────
# Classifier features deliberately exclude PM25 — PM25 is the *source* of the
# AQI label (Good/Moderate/Poor), so including it causes trivial 100 % accuracy
# (pure data leakage).  The classifier must infer air quality from the correlated
# sensor readings: PM10, Temperature, and Humidity.
CLF_FEATURES  = ["PM10", "Temperature", "Humidity"]

# Keep FEATURES as the full set used for display / predict form reference
FEATURES      = ["PM25", "PM10", "Temperature", "Humidity"]

CAT_ORDER     = ["Good", "Moderate", "Poor"]
REG_FEATURES  = ["PM10", "Temperature", "Humidity"]
REG_TARGET    = "PM25"
CAT_COLORS    = {"Good": "#2a9d8f", "Moderate": "#f4a261", "Poor": "#d1495b"}

# Fast-mode: sample at most this many rows per CSV file.
# Each file is ~168 MB; 5 000 rows still gives robust statistics across 50 files.
MAX_ROWS_PER_FILE = 5_000


# ── Helpers ───────────────────────────────────────────────────────────────────
def natural_sort_key(s):
    return [int(t) if t.isdigit() else t.lower() for t in re.split(r'(\d+)', s)]


def air_quality_category(pm25: float) -> str:
    if pm25 <= 50:
        return "Good"
    if pm25 <= 100:
        return "Moderate"
    return "Poor"


def _col_mapping(path: str, all_cols: list) -> dict:
    """
    Return column rename mapping for ThingSpeak-format CSVs.

    All files share the same column layout:
        created_at, entry_id, field1, field2, field3, field4, field5, field6, field7, ...

    The sensor assignment differs by file number:
        Files 01–11: field1=Temperature  field2=Humidity  field3=PM25  field4=PM10
        Files 12–50: field1=PM10         field2=PM25      field3=Humidity field4=Temperature
    """
    fname = os.path.basename(path)
    m = re.search(r'(\d{1,2})', fname)
    loc_num = int(m.group(1)) if m else None

    if loc_num and 1 <= loc_num <= 11:
        return {
            'field1': 'Temperature',
            'field2': 'Humidity',
            'field3': 'PM25',
            'field4': 'PM10',
        }
    else:
        return {
            'field1': 'PM10',
            'field2': 'PM25',
            'field3': 'Humidity',
            'field4': 'Temperature',
        }


def _read_location_csv(path: str, fast: bool = True) -> pd.DataFrame:
    """
    Read one ThingSpeak CSV, normalise columns to canonical names.

    ThingSpeak format: created_at, entry_id, field1..field7, latitude, longitude, elevation, status

    fast=True  → read only the first MAX_ROWS_PER_FILE data rows via nrows
    fast=False → read entire file and resample to hourly
    """
    # ── 1. Read ───────────────────────────────────────────────────────────────
    read_kw = dict(low_memory=False)
    if fast:
        read_kw['nrows'] = MAX_ROWS_PER_FILE

    try:
        df = pd.read_csv(path, **read_kw)
    except Exception:
        return pd.DataFrame()

    if df.empty:
        return df

    # ── 2. Timestamp from 'created_at' ───────────────────────────────────────
    if 'created_at' in df.columns:
        df['timestamp'] = pd.to_datetime(df['created_at'], errors='coerce', utc=True)
        df['timestamp'] = df['timestamp'].dt.tz_localize(None)   # strip tz → naive
    else:
        # Fallback: look for any datetime-ish column
        dt_cols = [c for c in df.columns if any(k in c.lower() for k in ('time', 'date', 'created'))]
        if dt_cols:
            df['timestamp'] = pd.to_datetime(df[dt_cols[0]], errors='coerce')
        else:
            df['timestamp'] = pd.NaT

    # ── 3. Rename field1–field4 to sensor names ───────────────────────────────
    mapping = _col_mapping(path, list(df.columns))
    df = df.rename(columns=mapping)

    # ── 4. Coerce sensor columns to numeric ───────────────────────────────────
    for col in FEATURES:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors='coerce')

    # ── 5. Full-mode: hourly resample ─────────────────────────────────────────
    if not fast and 'timestamp' in df.columns:
        df = df.dropna(subset=['timestamp'])
        try:
            df = (
                df.set_index('timestamp')
                  .resample('h')
                  .mean(numeric_only=True)
                  .reset_index()
            )
        except Exception:
            pass

    return df


# ── Public API ────────────────────────────────────────────────────────────────

def load_and_prepare(source=None, fast: bool = True) -> pd.DataFrame:
    """
    Load all CSVs from data/ (or a single source path) and return a clean DataFrame.

    Columns: timestamp, location, PM25, PM10, Temperature, Humidity, AQI_Category

    Parameters
    ----------
    source : str or None
        Path to a single CSV.  None → scan data/ directory.
    fast : bool
        True  = sample MAX_ROWS_PER_FILE rows per file  (API / server startup)
        False = full load with hourly resampling         (analysis script)
    """
    base     = os.path.join(os.path.dirname(__file__), '..', '..')
    data_dir = os.path.normpath(os.path.join(base, 'data'))

    if source:
        files = [source]
    else:
        if not os.path.isdir(data_dir):
            raise FileNotFoundError(f"data/ directory not found at {data_dir}")
        files = sorted(
            [os.path.join(data_dir, f) for f in os.listdir(data_dir)
             if f.lower().endswith('.csv')],
            key=natural_sort_key,
        )

    parts = []
    for path in files:
        try:
            df = _read_location_csv(path, fast=fast)
        except Exception:
            continue

        if df.empty:
            continue

        # Infer location label from filename
        fname = os.path.basename(path)
        m = re.search(r'(\d{1,2})', fname)
        loc_label = str(int(m.group(1))) if m else fname
        df['location'] = loc_label

        # Ensure all required columns exist
        for col in ['timestamp', 'location', *FEATURES]:
            if col not in df.columns:
                df[col] = pd.NA

        df = df[['timestamp', 'location', *FEATURES]].copy()
        df['timestamp'] = pd.to_datetime(df['timestamp'], errors='coerce')
        df = df.dropna(subset=['timestamp'])
        df = df.dropna(subset=FEATURES, how='all')

        parts.append(df)

    if not parts:
        return pd.DataFrame(columns=['timestamp', 'location', *FEATURES, 'AQI_Category'])

    out = pd.concat(parts, ignore_index=True)
    out['location'] = out['location'].astype(str)

    # Forward/back-fill small gaps per location
    out = out.sort_values(['location', 'timestamp'])
    out[FEATURES] = (
        out.groupby('location')[FEATURES]
           .transform(lambda x: x.ffill().bfill())
    )

    out['AQI_Category'] = out['PM25'].apply(
        lambda v: air_quality_category(float(v)) if pd.notna(v) else pd.NA
    )

    return out


def train_models(df: pd.DataFrame, test_size: float = 0.25,
                 random_state: int = 0) -> dict:
    """Train four classifiers and return a result bundle.

    Features used: CLF_FEATURES = [PM10, Temperature, Humidity]
    PM25 is intentionally excluded — it is the direct source of AQI_Category
    (Good/Moderate/Poor), so including it causes trivial 100 % accuracy
    (data leakage).  The classifier must learn from correlated sensors instead.
    """
    df2 = df.dropna(subset=CLF_FEATURES + ['AQI_Category']).copy()
    X   = df2[CLF_FEATURES]
    y   = df2['AQI_Category']
    locs = df2['location'].reset_index(drop=True)

    stratify = y if y.nunique() > 1 else None
    X_train, X_test, y_train, y_test, loc_train, loc_test = train_test_split(
        X, y, locs, test_size=test_size, random_state=random_state,
        stratify=stratify,
    )

    scaler     = StandardScaler().fit(X_train)
    X_train_sc = scaler.transform(X_train)
    X_test_sc  = scaler.transform(X_test)

    # n_jobs=1 keeps sklearn single-threaded → never blocks uvicorn's event loop
    classifiers = {
        'Logistic Regression': (LogisticRegression(max_iter=300, random_state=random_state), True),
        'Decision Tree':       (DecisionTreeClassifier(max_depth=8, random_state=random_state), False),
        'Random Forest':       (RandomForestClassifier(n_estimators=50, max_depth=10, random_state=random_state, n_jobs=1), False),
        'KNN':                 (KNeighborsClassifier(n_neighbors=5), True),
    }

    trained, predictions, probs, rows = {}, {}, {}, []

    for name, (model, needs_scale) in classifiers.items():
        Xtr = X_train_sc if needs_scale else X_train.values
        Xte = X_test_sc  if needs_scale else X_test.values
        model.fit(Xtr, y_train)
        preds = model.predict(Xte)
        trained[name]     = model
        predictions[name] = preds
        try:
            probs[name] = model.predict_proba(Xte)
        except Exception:
            probs[name] = None

        rows.append({
            'Model':     name,
            'Accuracy':  accuracy_score(y_test, preds),
            'Precision': precision_score(y_test, preds, average='weighted', zero_division=0),
            'Recall':    recall_score(y_test, preds, average='weighted', zero_division=0),
            'F1':        f1_score(y_test, preds, average='weighted', zero_division=0),
        })

    metrics   = pd.DataFrame(rows)
    best_name = metrics.sort_values('Accuracy', ascending=False).iloc[0]['Model']

    rf = trained.get('Random Forest')
    if rf is not None and hasattr(rf, 'feature_importances_'):
        importances = pd.DataFrame({
            'Feature':    CLF_FEATURES,
            'Importance': rf.feature_importances_,
        }).sort_values('Importance', ascending=False)
    else:
        importances = pd.DataFrame({'Feature': CLF_FEATURES, 'Importance': [0] * len(CLF_FEATURES)})

    test_df = X_test.copy()
    test_df['AQI_Category'] = y_test.values
    test_df['location']     = loc_test.values

    needs_scaling = {name: ns for name, (_, ns) in classifiers.items()}

    return {
        'models':        trained,
        'scaler':        scaler,
        'needs_scaling': needs_scaling,
        'clf_features':  CLF_FEATURES,          # stored so predict_one knows what to use
        'predictions':   predictions,
        'probabilities': probs,
        'y_test':        y_test.reset_index(drop=True),
        'n_train':       len(X_train),
        'n_test':        len(X_test),
        'metrics':       metrics,
        'best_name':     best_name,
        'importances':   importances,
        'test_df':       test_df.reset_index(drop=True),
        'present':       [c for c in CAT_ORDER if c in y.unique()],
    }


def per_location_accuracy(bundle: dict) -> pd.DataFrame:
    """Return per-location accuracy for the best classifier."""
    if not bundle or 'test_df' not in bundle:
        return pd.DataFrame(columns=['location', 'Accuracy'])

    test_df = bundle['test_df'].copy()
    best    = bundle['best_name']
    test_df['pred']       = bundle['predictions'][best]
    test_df['is_correct'] = (test_df['pred'] == test_df['AQI_Category']).astype(int)

    grouped = test_df.groupby('location')['is_correct'].mean().reset_index()
    grouped.columns = ['location', 'Accuracy']
    return grouped


def train_regression(df: pd.DataFrame, test_size: float = 0.25,
                     random_state: int = 0) -> dict:
    """Train regression models to predict PM2.5 from PM10, Temp, Humidity."""
    df2 = df.dropna(subset=REG_FEATURES + [REG_TARGET]).copy()
    X   = df2[REG_FEATURES]
    y   = df2[REG_TARGET]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=test_size, random_state=random_state,
    )

    regressors = {
        'Linear Regression': LinearRegression(),
        'Random Forest':     RandomForestRegressor(n_estimators=50, random_state=random_state, n_jobs=1),
    }

    preds, rows = {}, []
    for name, model in regressors.items():
        model.fit(X_train, y_train)
        yp = model.predict(X_test)
        preds[name] = yp
        rows.append({
            'Model': name,
            'R2':    r2_score(y_test, yp),
            'MAE':   mean_absolute_error(y_test, yp),
            'RMSE':  _rmse_fn(y_test, yp),
        })

    metrics = pd.DataFrame(rows)
    best    = metrics.sort_values('R2', ascending=False).iloc[0]['Model']

    return {
        'metrics':     metrics,
        'best':        best,
        'predictions': preds,
        'y_test':      y_test.reset_index(drop=True),
        'X_test':      X_test.reset_index(drop=True),
    }


def predict_one(bundle: dict, model_name: str, feature_dict: dict):
    """Single-sample inference. Returns (prediction_label, probabilities_dict).

    Uses bundle['clf_features'] (PM10, Temperature, Humidity) — the same
    feature set the classifiers were trained on.  PM25 from the form is passed
    through but not used as a model input, preventing leakage.
    """
    model       = bundle['models'][model_name]
    clf_feats   = bundle.get('clf_features', CLF_FEATURES)
    x = np.array([[feature_dict[f] for f in clf_feats]], dtype=float)
    if bundle['needs_scaling'].get(model_name, False):
        x = bundle['scaler'].transform(x)

    pred = model.predict(x)[0]
    try:
        proba = dict(zip(model.classes_, model.predict_proba(x)[0].tolist()))
    except (AttributeError, NotImplementedError):
        proba = {}
    return pred, proba
