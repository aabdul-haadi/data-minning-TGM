
"""
app.py  —  Air Quality Classification & Regression System (Streamlit GUI)

Classifies air quality (Good / Moderate / Poor) from sensor readings, comparing
Logistic Regression, Decision Tree, Random Forest, and KNN; adds a PM2.5
regression task and a per-location performance breakdown.

Run:  streamlit run app.py
"""
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import streamlit as st
from sklearn.metrics import confusion_matrix

import aqi_pipeline as P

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

# ============================================================ PREDICT
with tabs[0]:
    st.subheader("Enter sensor readings")
    c1, c2 = st.columns(2)
    with c1:
        pm25 = st.slider("PM2.5 (µg/m³)", 0.0, 500.0, 60.0, 1.0)
        pm10 = st.slider("PM10 (µg/m³)", 0.0, 600.0, 120.0, 1.0)
    with c2:
        temp = st.slider("Temperature (°C)", 16.0, 43.0, 30.0, 0.5)
        hum  = st.slider("Relative humidity (%)", 15.0, 83.0, 50.0, 1.0)

    bundle = st.session_state._bundle
    model_choice = st.selectbox(
        "Model",
        list(bundle["models"].keys()) if bundle else ["Random Forest"],
        index=list(bundle["models"].keys()).index(best) if bundle else 0,
        help=f"'{best}' is the most accurate on the test set." if bundle else None,
        disabled=not bool(bundle),
    )



    if st.button("Classify Air Quality", type="primary", disabled=not bool(bundle)):
        pred, proba = P.predict_one(
            bundle,
            model_choice,
            {"PM25": pm25, "PM10": pm10, "Temperature": temp, "Humidity": hum},
        )


        color = P.CAT_COLORS.get(pred, "#444")
        warn = " ⚠️ Unhealthy air!" if pred == "Poor" else ""
        st.markdown(f"<div style='padding:18px;border-radius:12px;background:{color};color:white;"
                    f"text-align:center;font-size:26px;font-weight:700'>Air Quality: {pred}{warn}</div>",
                    unsafe_allow_html=True)
        st.markdown("**Confidence per category**")
        st.bar_chart(pd.Series(proba).reindex(present).fillna(0))
    else:
        st.info("Set the sensor values and click **Classify Air Quality**.")

# ============================================================ OVERVIEW
with tabs[1]:
    c1, c2, c3, c4 = st.columns(4)
    c1.metric("Hourly records", f"{len(df):,}")
    c2.metric("Sensor locations", df["location"].nunique())
    c3.metric("Date range", f"{df.timestamp.min():%b %Y} – {df.timestamp.max():%b %Y}")
    c4.metric("Categories", df["AQI_Category"].nunique())

    st.subheader("Air-quality category distribution")
    counts = df["AQI_Category"].value_counts().reindex(present).fillna(0).astype(int)
    fig, ax = plt.subplots(figsize=(7.5, 3.2))
    ax.bar(counts.index, counts.values, color=[P.CAT_COLORS.get(c, "#888") for c in counts.index])
    for i, v in enumerate(counts.values):
        ax.text(i, v, str(v), ha="center", va="bottom", fontsize=9)
    ax.set_ylabel("Hourly observations")
    st.pyplot(fig, clear_figure=True)

    st.subheader("Descriptive statistics")
    st.dataframe(df[["PM25", "PM10", "Humidity", "Temperature"]]
                 .describe().T.round(2).rename(columns={"50%": "median"}), width='stretch')

# ============================================================ EXPLORE
with tabs[2]:
    a, b = st.columns(2)
    with a:
        st.subheader("PM2.5 histogram")
        fig, ax = plt.subplots(figsize=(6, 3.6))
        sns.histplot(df["PM25"], kde=True, ax=ax, color="#d1495b", bins=40)
        ax.set_xlabel("PM2.5 (µg/m³)")
        st.pyplot(fig, clear_figure=True)
        st.subheader("Temperature vs PM2.5")
        fig, ax = plt.subplots(figsize=(6, 3.6))
        sns.scatterplot(data=df.sample(min(4000, len(df))), x="Temperature", y="PM25",
                        hue="AQI_Category", palette=P.CAT_COLORS, s=12, ax=ax)
        st.pyplot(fig, clear_figure=True)
    with b:
        st.subheader("Correlation heatmap")
        fig, ax = plt.subplots(figsize=(6, 3.6))
        sns.heatmap(df[["PM25", "PM10", "Humidity", "Temperature"]].corr(),
                    annot=True, fmt=".2f", cmap="RdBu_r", center=0, square=True, ax=ax)
        st.pyplot(fig, clear_figure=True)
        st.subheader("Humidity vs PM10")
        fig, ax = plt.subplots(figsize=(6, 3.6))
        sns.scatterplot(data=df.sample(min(4000, len(df))), x="Humidity", y="PM10",
                        hue="AQI_Category", palette=P.CAT_COLORS, s=12, ax=ax)
        st.pyplot(fig, clear_figure=True)

# ============================================================ CLASSIFIERS
with tabs[3]:
    st.subheader("Classifier comparison")

    if st.session_state._bundle is None:
        st.warning("Model training is disabled until you click the button below.")
        if st.button("Train classifiers now", type="primary"):
            with st.spinner("Loading data + training models (this can take a while)…"):
                st.session_state._bundle = get_models(df)
            st.rerun()

    bundle = st.session_state._bundle
    if bundle is None:
        st.info("After training, the metrics + plots will appear here.")
        st.stop()

    st.dataframe(bundle["metrics"].set_index("Model"), width='stretch')

    st.success(f"🏆 Most accurate model: **{best}**")
    st.caption(f"Train/Test split = {bundle['n_train']} / {bundle['n_test']}.")

    st.markdown("**Accuracy comparison**")
    fig, ax = plt.subplots(figsize=(7.5, 3.2))
    m = bundle["metrics"]
    ax.bar(m["Model"], m["Accuracy"], color=["#4c72b0", "#55a868", "#c44e52", "#8172b3"]) 
    for i, v in enumerate(m["Accuracy"]):
        ax.text(i, v, f"{v:.3f}", ha="center", va="bottom")
    ax.set_ylim(0, 1.1); ax.set_ylabel("Accuracy"); plt.xticks(rotation=12)
    st.pyplot(fig, clear_figure=True)

    col_cm, col_fi = st.columns(2)
    with col_cm:
        st.markdown(f"**Confusion matrix — {best}**")
        cm = confusion_matrix(bundle["y_test"], bundle["predictions"][best], labels=present)
        fig, ax = plt.subplots(figsize=(5, 4))
        sns.heatmap(cm, annot=True, fmt="d", cmap="Blues", cbar=False,
                    xticklabels=present, yticklabels=present, ax=ax)
        ax.set_xlabel("Predicted"); ax.set_ylabel("Actual")
        st.pyplot(fig, clear_figure=True)
    with col_fi:
        st.markdown("**Feature importance (Random Forest)**")
        imp = bundle["importances"]
        fig, ax = plt.subplots(figsize=(5, 4))
        ax.barh(imp["Feature"], imp["Importance"], color="#2a9d8f")
        ax.set_xlabel("Importance")
        st.pyplot(fig, clear_figure=True)

# ============================================================ REGRESSION
with tabs[4]:
    st.subheader("PM2.5 estimation (regression)")
    st.write("Estimating **PM2.5** from **PM10, temperature, and humidity** — useful when a "
             "PM2.5 sensor is unavailable. This is a genuine prediction task (PM2.5 is *not* "
             "trivially derivable from these inputs).")

    if st.session_state._reg is None:
        st.warning("Regression training is disabled until you click the button below.")
        if st.button("Train regression now", type="primary"):
            with st.spinner("Loading data + training regression models (this can take a while)…"):
                st.session_state._reg = get_regression(df)
            st.rerun()

    reg = st.session_state._reg
    if reg is None:
        st.info("After training, the regression metrics + plot will appear here.")
        st.stop()

    st.dataframe(reg["metrics"].set_index("Model"), width='stretch')
    st.success(f"🏆 Best regressor: **{reg['best']}** (higher R² is better)")


    st.markdown("**Predicted vs actual PM2.5 (best regressor)**")
    yt = reg["y_test"]; yp = reg["predictions"][reg["best"]]
    idx = np.random.RandomState(0).choice(len(yt), size=min(3000, len(yt)), replace=False)
    fig, ax = plt.subplots(figsize=(6, 5))
    ax.scatter(yt[idx], yp[idx], s=8, alpha=0.4, color="#0077b6")
    lim = [0, max(yt.max(), yp.max())]
    ax.plot(lim, lim, "r--", lw=1.5, label="perfect")
    ax.set_xlabel("Actual PM2.5 (µg/m³)"); ax.set_ylabel("Predicted PM2.5 (µg/m³)")
    ax.legend()
    st.pyplot(fig, clear_figure=True)

# ============================================================ PER-LOCATION
with tabs[5]:
    st.subheader("Per-location performance (best classifier)")
    pl = P.per_location_accuracy(bundle)
    if len(pl) == 1:
        st.info("Only one sensor location is loaded. Add more AirIoT files to the `data/` "
                "folder to see a full per-location breakdown.")
    st.dataframe(pl.set_index("location"), width='stretch')
    fig, ax = plt.subplots(figsize=(min(13, 1 + 0.3 * len(pl)), 3.6))
    ax.bar(pl["location"].astype(str), pl["Accuracy"], color="#3a7ca5")
    ax.set_ylim(0, 1.05); ax.set_xlabel("Sensor location"); ax.set_ylabel("Accuracy")
    ax.set_title(f"{best} accuracy by location")
    plt.xticks(rotation=90, fontsize=7)
    st.pyplot(fig, clear_figure=True)
