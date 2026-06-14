import os, re, glob
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression, LinearRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import (accuracy_score, precision_score, recall_score,
                             f1_score, r2_score, mean_absolute_error, mean_squared_error)

FEATURES   = ["PM25", "PM10", "Temperature", "Humidity"]
CAT_ORDER  = ["Good", "Moderate", "Poor"]
REG_FEATURES = ["PM10", "Temperature", "Humidity"]
REG_TARGET   = "PM25"

def air_quality_category(pm25):
    if pm25 <= 50:  return "Good"
    if pm25 <= 100: return "Moderate"
    return "Poor"

def load_and_prepare(source=None):
    # Implementation logic for loading CSVs and cleaning data
    # ... (referencing original logic provided in context)
    pass

def train_models(df):
    # ML logic for classification
    pass

def train_regression(df):
    # ML logic for regression
    pass

def predict_one(bundle, model_name, feature_dict):
    model = bundle["models"][model_name]
    x = np.array([[feature_dict[f] for f in FEATURES]], dtype=float)
    if bundle["needs_scaling"][model_name]:
        x = bundle["scaler"].transform(x)
    pred = model.predict(x)[0]
    proba = dict(zip(model.classes_, model.predict_proba(x)[0]))
    return pred, proba
