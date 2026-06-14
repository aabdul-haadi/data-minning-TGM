"""
air_quality_analysis.py
Generates the report graphs and statistics for the Air Quality Classification project.

Six report graphs (saved to outputs/figures/):
  1. Air Quality Distribution (Good / Moderate / Poor)
  2. PM2.5 Histogram
  3. Temperature vs PM2.5
  4. Humidity vs PM10
  5. Accuracy Comparison (Logistic Regression vs Decision Tree vs Random Forest)
  6. Confusion Matrix (best model)
Also writes descriptive statistics and model metrics as CSV.
Run:  python air_quality_analysis.py [optional_csv_path]
"""
import os, sys, json
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.metrics import confusion_matrix, classification_report

import aqi_pipeline as P

sns.set_theme(style="whitegrid")
plt.rcParams.update({"savefig.dpi": 150, "savefig.bbox": "tight"})

BASE = os.path.dirname(os.path.abspath(__file__))
OUT  = os.path.join(BASE, "outputs"); FIG = os.path.join(OUT, "figures")
os.makedirs(FIG, exist_ok=True)

SOURCE = sys.argv[1] if len(sys.argv) > 1 else None   # None -> all CSVs in data/
df = P.load_and_prepare(SOURCE)
print(f"Loaded {df['location'].nunique()} location(s), {len(df):,} hourly records")
present_classes = [c for c in P.CAT_ORDER if c in df["AQI_Category"].astype(str).unique()]
print("Classes:", df["AQI_Category"].value_counts().reindex(P.CAT_ORDER).to_dict())

# ---------- statistics (mean / median / mode + grouped) ----------
rows = []
for c in ["PM25", "PM10", "Humidity", "Temperature"]:
    s = df[c]; mode = s.round().mode()
    rows.append({"Variable": c, "Mean": round(s.mean(),2), "Median": round(s.median(),2),
                 "Mode": round(float(mode.iloc[0]),2) if len(mode) else np.nan,
                 "Std": round(s.std(),2), "Min": round(s.min(),2), "Max": round(s.max(),2)})
pd.DataFrame(rows).to_csv(f"{OUT}/statistics_ungrouped.csv", index=False)

pm = df["PM25"]; bw = 50
edges = np.arange(0, (int(pm.max()//bw)+2)*bw + 1, bw)
freq = pd.cut(pm, bins=edges, right=False).value_counts().sort_index()
pd.DataFrame({"Interval": [f"{int(i.left)}-{int(i.right)}" for i in freq.index],
              "Frequency": freq.values}).to_csv(f"{OUT}/statistics_grouped_pm25.csv", index=False)

# ---------- train + compare models ----------
b = P.train_models(df); best = b["best_name"]
b["metrics"].to_csv(f"{OUT}/model_comparison.csv", index=False)
print(b["metrics"].to_string(index=False)); print("BEST:", best)

# ========== GRAPH 1: Air Quality Distribution ==========
fig, ax = plt.subplots(figsize=(7, 4.2))
counts = df["AQI_Category"].value_counts().reindex(present_classes)
ax.bar(counts.index, counts.values, color=[P.CAT_COLORS[c] for c in counts.index])
for i, v in enumerate(counts.values): ax.text(i, v, int(v), ha="center", va="bottom")
ax.set_title("Air Quality Distribution"); ax.set_ylabel("Number of hours")
fig.savefig(f"{FIG}/fig1_air_quality_distribution.png"); plt.close(fig)

# ========== GRAPH 2: PM2.5 Histogram ==========
fig, ax = plt.subplots(figsize=(7, 4.2))
sns.histplot(df["PM25"], bins=40, kde=True, color="#d1495b", ax=ax)
ax.axvline(50, ls="--", color="green", label="Good ≤ 50")
ax.axvline(100, ls="--", color="orange", label="Moderate ≤ 100")
ax.set_title("PM2.5 Distribution"); ax.set_xlabel("PM2.5 (µg/m³)"); ax.legend()
fig.savefig(f"{FIG}/fig2_pm25_histogram.png"); plt.close(fig)

# ========== GRAPH 3: Temperature vs PM2.5 ==========
fig, ax = plt.subplots(figsize=(7, 4.2))
sns.scatterplot(data=df, x="Temperature", y="PM25", hue="AQI_Category",
                palette=P.CAT_COLORS, s=14, ax=ax)
ax.set_title("Temperature vs PM2.5"); ax.set_xlabel("Temperature (°C)"); ax.set_ylabel("PM2.5 (µg/m³)")
fig.savefig(f"{FIG}/fig3_temperature_vs_pm25.png"); plt.close(fig)

# ========== GRAPH 4: Humidity vs PM10 ==========
fig, ax = plt.subplots(figsize=(7, 4.2))
sns.scatterplot(data=df, x="Humidity", y="PM10", hue="AQI_Category",
                palette=P.CAT_COLORS, s=14, ax=ax)
ax.set_title("Humidity vs PM10"); ax.set_xlabel("Humidity (%)"); ax.set_ylabel("PM10 (µg/m³)")
fig.savefig(f"{FIG}/fig4_humidity_vs_pm10.png"); plt.close(fig)

# ========== GRAPH 5: Accuracy Comparison ==========
fig, ax = plt.subplots(figsize=(7, 4.2))
m = b["metrics"]
bars = ax.bar(m["Model"], m["Accuracy"], color=["#4c72b0", "#55a868", "#c44e52"])
for i, v in enumerate(m["Accuracy"]): ax.text(i, v, f"{v:.3f}", ha="center", va="bottom")
ax.set_ylim(0, 1.08); ax.set_title("Model Accuracy Comparison"); ax.set_ylabel("Accuracy")
fig.savefig(f"{FIG}/fig5_accuracy_comparison.png"); plt.close(fig)

# ========== GRAPH 6: Confusion Matrix (best model) ==========
fig, ax = plt.subplots(figsize=(6, 5))
cm = confusion_matrix(b["y_test"], b["predictions"][best], labels=present_classes)
sns.heatmap(cm, annot=True, fmt="d", cmap="Blues", xticklabels=present_classes,
            yticklabels=present_classes, ax=ax)
ax.set_title(f"Confusion Matrix — {best} (best model)")
ax.set_xlabel("Predicted"); ax.set_ylabel("Actual")
fig.savefig(f"{FIG}/fig6_confusion_matrix.png"); plt.close(fig)

# ========== GRAPH 7: Per-location accuracy (best classifier) ==========
pl = P.per_location_accuracy(b)
pl.to_csv(f"{OUT}/per_location_accuracy.csv", index=False)
fig, ax = plt.subplots(figsize=(min(13, 1.5 + 0.3 * len(pl)), 4.2))
ax.bar(pl["location"].astype(str), pl["Accuracy"], color="#3a7ca5")
ax.set_ylim(0, 1.05); ax.set_xlabel("Sensor location"); ax.set_ylabel("Accuracy")
ax.set_title(f"Per-Location Accuracy ({best})")
plt.xticks(rotation=90, fontsize=7)
fig.savefig(f"{FIG}/fig7_per_location_accuracy.png"); plt.close(fig)

# ========== REGRESSION: estimate PM2.5 from PM10 + Temp + Humidity ==========
r = P.train_regression(df)
r["metrics"].to_csv(f"{OUT}/regression_metrics.csv", index=False)
print("Regression:"); print(r["metrics"].to_string(index=False))
yt, yp = r["y_test"], r["predictions"][r["best"]]
idx = np.random.RandomState(0).choice(len(yt), size=min(3000, len(yt)), replace=False)
# GRAPH 8: predicted vs actual
fig, ax = plt.subplots(figsize=(6, 5.2))
ax.scatter(yt[idx], yp[idx], s=8, alpha=0.4, color="#0077b6")
lim = [0, max(yt.max(), yp.max())]
ax.plot(lim, lim, "r--", lw=1.5, label="perfect prediction")
ax.set_xlabel("Actual PM2.5 (µg/m³)"); ax.set_ylabel("Predicted PM2.5 (µg/m³)")
ax.set_title(f"PM2.5 Regression — {r['best']}"); ax.legend()
fig.savefig(f"{FIG}/fig8_regression_pm25.png"); plt.close(fig)

# ---------- summary ----------
json.dump({"classes": df["AQI_Category"].value_counts().reindex(P.CAT_ORDER).to_dict(),
           "metrics": b["metrics"].to_dict(orient="records"), "best_model": best,
           "n_train": b["n_train"], "n_test": b["n_test"],
           "report": classification_report(b["y_test"], b["predictions"][best],
                                            labels=present_classes, zero_division=0, output_dict=True)},
          open(f"{OUT}/results_summary.json", "w"), indent=2, default=str)
print("DONE. 6 graphs + stats in", OUT)
