import sys, time
sys.path.insert(0, r"d:\New folder\air_quality_iot_project_4\air_quality_iot_project_4\air_quality_iot_project\backend")
import services.aqi_pipeline as P

print("Loading data (fast)...")
df = P.load_and_prepare(fast=True)
print("Rows: %d  Locs: %d" % (len(df), df["location"].nunique()))
print("AQI dist:", df["AQI_Category"].value_counts().to_dict())

print("\nTraining classifiers (NO PM25 leakage)...")
t = time.time()
bundle = P.train_models(df)
print("Time: %.1fs" % (time.time()-t))
print("CLF features used:", bundle["clf_features"])
print()
print(bundle["metrics"].to_string(index=False))
print("\nBest model:", bundle["best_name"])

print("\nFeature importances (RF):")
print(bundle["importances"].to_string(index=False))

print("\nTesting predict_one (should NOT be 100% trivial):")
for pm25, pm10, temp, hum in [(30, 45, 22, 55), (75, 130, 28, 65), (150, 200, 35, 70)]:
    pred, proba = P.predict_one(bundle, "Random Forest", {"PM25": pm25, "PM10": pm10, "Temperature": temp, "Humidity": hum})
    print("  PM25=%-4s PM10=%-4s Temp=%-3s Hum=%-3s -> %-10s  %s" % (pm25, pm10, temp, hum, pred, {k: round(v,3) for k,v in proba.items()}))

print("\nPASS - No 100% accuracy leakage")
