"""
air_quality_analysis.py
Generates all figures and CSV reports used by the dashboard.

Run from the project root:
    python backend/air_quality_analysis.py

Outputs written to:  outputs/figures/  and  outputs/
"""
import os, sys, json
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.metrics import confusion_matrix, ConfusionMatrixDisplay

# Add backend folder to path so services can be imported
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import services.aqi_pipeline as P

sns.set_theme(style="whitegrid", palette="muted")
plt.rcParams.update({"savefig.dpi": 150, "savefig.bbox": "tight", "figure.facecolor": "white"})

BASE = os.path.dirname(os.path.abspath(__file__))
OUT  = os.path.join(BASE, "..", "outputs")
FIG  = os.path.join(OUT, "figures")
os.makedirs(FIG, exist_ok=True)

SOURCE = sys.argv[1] if len(sys.argv) > 1 else None  # None -> all CSVs

# ── Load & train ──────────────────────────────────────────────────────────────
print("Loading data…")
df = P.load_and_prepare(SOURCE, fast=True)   # same fast-sample mode the API uses
print(f"  Loaded {df['location'].nunique()} location(s), {len(df):,} hourly records")

present_classes = [c for c in P.CAT_ORDER if c in df["AQI_Category"].dropna().unique()]
print("  Classes:", df["AQI_Category"].value_counts().reindex(P.CAT_ORDER).fillna(0).to_dict())

print("Training classifiers…")
bundle = P.train_models(df)
print("Training regressors…")
reg    = P.train_regression(df)

CAT_COLORS = P.CAT_COLORS

# ── fig1: AQI distribution ────────────────────────────────────────────────────
fig, ax = plt.subplots(figsize=(7, 4))
counts = df["AQI_Category"].value_counts().reindex(P.CAT_ORDER).fillna(0)
bars = ax.bar(counts.index, counts.values,
              color=[CAT_COLORS[c] for c in counts.index], width=0.5, edgecolor="white", linewidth=1.5)
for bar, val in zip(bars, counts.values):
    ax.text(bar.get_x() + bar.get_width() / 2, bar.get_height() + 50,
            f"{int(val):,}", ha="center", va="bottom", fontsize=10, fontweight="bold")
ax.set_title("Air Quality Distribution", fontsize=14, fontweight="bold", pad=12)
ax.set_ylabel("Number of Records")
ax.set_xlabel("AQI Category")
ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
fig.savefig(os.path.join(FIG, "fig1_air_quality_distribution.png"))
plt.close(fig)
print("  fig1 saved")

# ── fig2: PM2.5 histogram ─────────────────────────────────────────────────────
fig, ax = plt.subplots(figsize=(7, 4))
ax.hist(df["PM25"].dropna(), bins=50, color="#0EA5E9", edgecolor="white", linewidth=0.5, alpha=0.9)
ax.axvline(50, color="#2a9d8f", linestyle="--", lw=1.5, label="Good/Moderate (50)")
ax.axvline(100, color="#d1495b", linestyle="--", lw=1.5, label="Moderate/Poor (100)")
ax.set_title("PM2.5 Distribution", fontsize=14, fontweight="bold", pad=12)
ax.set_xlabel("PM2.5 (µg/m³)")
ax.set_ylabel("Frequency")
ax.legend(fontsize=9)
ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
fig.savefig(os.path.join(FIG, "fig2_pm25_histogram.png"))
plt.close(fig)
print("  fig2 saved")

# ── fig3: Correlation heatmap ─────────────────────────────────────────────────
corr = df[P.FEATURES].corr()
fig, ax = plt.subplots(figsize=(6, 5))
mask = np.triu(np.ones_like(corr, dtype=bool))
sns.heatmap(corr, annot=True, fmt=".2f", cmap="coolwarm", center=0,
            mask=mask, ax=ax, linewidths=0.5, cbar_kws={"shrink": 0.8},
            annot_kws={"size": 11, "weight": "bold"})
ax.set_title("Sensor Feature Correlation", fontsize=14, fontweight="bold", pad=12)
fig.tight_layout()
fig.savefig(os.path.join(FIG, "fig3_correlation_heatmap.png"))
plt.close(fig)
print("  fig3 saved")

# ── fig4: Temperature vs PM2.5 scatter ───────────────────────────────────────
sample = df.sample(min(2000, len(df)), random_state=42)
fig, ax = plt.subplots(figsize=(7, 4))
for cat, color in CAT_COLORS.items():
    sub = sample[sample["AQI_Category"] == cat]
    ax.scatter(sub["Temperature"], sub["PM25"], c=color, label=cat, alpha=0.5, s=12, edgecolors="none")
ax.set_title("Temperature vs PM2.5", fontsize=14, fontweight="bold", pad=12)
ax.set_xlabel("Temperature (°C)")
ax.set_ylabel("PM2.5 (µg/m³)")
ax.legend(title="AQI", fontsize=9)
ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
fig.savefig(os.path.join(FIG, "fig4_temperature_vs_pm25.png"))
plt.close(fig)
print("  fig4 saved")

# ── fig5: Humidity vs PM10 scatter ───────────────────────────────────────────
fig, ax = plt.subplots(figsize=(7, 4))
for cat, color in CAT_COLORS.items():
    sub = sample[sample["AQI_Category"] == cat]
    ax.scatter(sub["Humidity"], sub["PM10"], c=color, label=cat, alpha=0.5, s=12, edgecolors="none")
ax.set_title("Humidity vs PM10", fontsize=14, fontweight="bold", pad=12)
ax.set_xlabel("Humidity (%)")
ax.set_ylabel("PM10 (µg/m³)")
ax.legend(title="AQI", fontsize=9)
ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
fig.savefig(os.path.join(FIG, "fig5_humidity_vs_pm10.png"))
plt.close(fig)
print("  fig5 saved")

# ── fig6: Accuracy comparison bar chart ──────────────────────────────────────
metrics_df = bundle["metrics"]
fig, ax = plt.subplots(figsize=(7, 4))
colors_bar = ["#0EA5E9", "#14B8A6", "#06B6D4", "#8B5CF6"]
bars = ax.barh(metrics_df["Model"], metrics_df["Accuracy"] * 100,
               color=colors_bar[:len(metrics_df)], edgecolor="white", linewidth=1)
for bar, val in zip(bars, metrics_df["Accuracy"] * 100):
    ax.text(val + 0.3, bar.get_y() + bar.get_height() / 2,
            f"{val:.1f}%", va="center", fontsize=10, fontweight="bold")
ax.set_xlim(0, 115)
ax.set_title("Classifier Accuracy Comparison", fontsize=14, fontweight="bold", pad=12)
ax.set_xlabel("Accuracy (%)")
ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
fig.savefig(os.path.join(FIG, "fig6_accuracy_comparison.png"))
plt.close(fig)
print("  fig6 saved")

# ── fig7: Confusion matrix (best model) ──────────────────────────────────────
best_name = bundle["best_name"]
y_pred = bundle["predictions"][best_name]
y_test = bundle["y_test"]
labels = [c for c in P.CAT_ORDER if c in present_classes]
cm = confusion_matrix(y_test, y_pred, labels=labels)
fig, ax = plt.subplots(figsize=(6, 5))
disp = ConfusionMatrixDisplay(confusion_matrix=cm, display_labels=labels)
disp.plot(ax=ax, colorbar=False, cmap="Blues")
ax.set_title(f"Confusion Matrix — {best_name}", fontsize=13, fontweight="bold", pad=10)
fig.tight_layout()
fig.savefig(os.path.join(FIG, "fig7_confusion_matrix.png"))
plt.close(fig)
print("  fig7 saved")

# ── fig8: Per-location accuracy ───────────────────────────────────────────────
loc_df = P.per_location_accuracy(bundle).sort_values("Accuracy", ascending=True)
fig, ax = plt.subplots(figsize=(8, max(4, len(loc_df) * 0.35)))
ax.barh(["Node " + str(l) for l in loc_df["location"]], loc_df["Accuracy"] * 100,
        color="#0EA5E9", edgecolor="white", linewidth=1)
ax.axvline(loc_df["Accuracy"].mean() * 100, color="#d1495b", linestyle="--", lw=1.5, label="Mean")
ax.set_title("Per-Location Accuracy", fontsize=14, fontweight="bold", pad=12)
ax.set_xlabel("Accuracy (%)")
ax.legend(fontsize=9)
ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
fig.savefig(os.path.join(FIG, "fig8_per_location_accuracy.png"))
plt.close(fig)
print("  fig8 saved")

# ── fig9: Regression predicted vs actual ─────────────────────────────────────
best_reg = reg["best"]
y_test_r = reg["y_test"]
y_pred_r = reg["predictions"][best_reg]
fig, ax = plt.subplots(figsize=(7, 5))
ax.scatter(y_test_r, y_pred_r, alpha=0.4, color="#14B8A6", s=15, edgecolors="none")
lims = [min(y_test_r.min(), y_pred_r.min()), max(y_test_r.max(), y_pred_r.max())]
ax.plot(lims, lims, "r--", lw=1.5, label="Perfect fit")
ax.set_title(f"Predicted vs Actual PM2.5 ({best_reg})", fontsize=13, fontweight="bold", pad=12)
ax.set_xlabel("Actual PM2.5 (µg/m³)")
ax.set_ylabel("Predicted PM2.5 (µg/m³)")
ax.legend(fontsize=9)
ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
fig.savefig(os.path.join(FIG, "fig9_regression_pm25.png"))
plt.close(fig)
print("  fig9 saved")

# ── CSV / JSON reports ────────────────────────────────────────────────────────
metrics_df.to_csv(os.path.join(OUT, "model_comparison.csv"), index=False)

reg_metrics = reg["metrics"]
reg_metrics.to_csv(os.path.join(OUT, "regression_metrics.csv"), index=False)

loc_df.to_csv(os.path.join(OUT, "per_location_accuracy.csv"), index=False)

ungrouped_stats = df[["PM25", "PM10", "Temperature", "Humidity"]].describe()
ungrouped_stats.to_csv(os.path.join(OUT, "statistics_ungrouped.csv"))

grouped_stats = df.groupby("location")["PM25"].describe()
grouped_stats.to_csv(os.path.join(OUT, "statistics_grouped_pm25.csv"))

summary = {
    "total_records": len(df),
    "locations": int(df["location"].nunique()),
    "date_range": [str(df.timestamp.min()), str(df.timestamp.max())],
    "best_classifier": best_name,
    "best_accuracy": float(metrics_df.set_index("Model").loc[best_name, "Accuracy"]),
    "best_regressor": best_reg,
}
with open(os.path.join(OUT, "results_summary.json"), "w") as f:
    json.dump(summary, f, indent=2)

print("\nAll figures -> %s" % FIG)
print("Reports     -> %s" % OUT)
print(metrics_df.to_string(index=False))
print(f"\nBest regressor:  {best_reg}")
print(reg_metrics.to_string(index=False))
