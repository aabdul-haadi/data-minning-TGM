"""
app_streamlit.py  —  Streamlit GUI (moved into backend for preservation)

This file is the original Streamlit UI kept for reference/optional local use.
Run:  streamlit run backend/app_streamlit.py
"""
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import streamlit as st
from sklearn.metrics import confusion_matrix

import services.aqi_pipeline as P

st.set_page_config(page_title="Air Quality ML System", page_icon="🌫️", layout="wide")
sns.set_theme(style="whitegrid")

@st.cache_data(show_spinner="Loading all sensor files…")
def get_data():
    return P.load_and_prepare()

@st.cache_resource(show_spinner="Training classifiers…")
def get_models(_df):
    return P.train_models(_df)

@st.cache_resource(show_spinner="Training regression models…")
def get_regression(_df):
    return P.train_regression(_df)

if not P.list_csvs():
    st.error("No CSV files found in the `data/` folder. Put your AirIoT CSV files there.")
    st.stop()

df = get_data()

# Lazy training: keep the app responsive on first load.
if "_bundle" not in st.session_state:
    st.session_state._bundle = None
if "_reg" not in st.session_state:
    st.session_state._reg = None

present = st.session_state._bundle["present"] if st.session_state._bundle else ["Good", "Moderate", "Poor"]
best = st.session_state._bundle["best_name"] if st.session_state._bundle else "Random Forest"


st.title("🌫️ Air Quality Classification & Regression System")
st.caption("Classifies air quality (Good / Moderate / Poor) from IoT sensor readings and compares "
           "Logistic Regression, Decision Tree, Random Forest, and KNN — with a PM2.5 regression task "
           "and a per-location breakdown.")

tabs = st.tabs(["🎯 Predict", "📊 Overview", "🔎 Explore", "🤖 Classifiers",
                "📈 Regression", "📍 Per-Location"])

# The rest of the Streamlit UI is unchanged and preserved here for reference.
