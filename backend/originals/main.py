from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import sys
import os

import aqi_pipeline as P

app = FastAPI(title="Air Quality IoT API")

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global state to hold trained models
state = {
    "df": None,
    "bundle": None,
    "reg": None
}

class PredictionRequest(BaseModel):
    PM25: float
    PM10: float
    Temperature: float
    Humidity: float
    model_name: str = "Random Forest"

@app.on_event("startup")
async def startup_event():
    # Pre-load data and train models on start
    state["df"] = P.load_and_prepare()
    state["bundle"] = P.train_models(state["df"])
    state["reg"] = P.train_regression(state["df"])

@app.get("/api/overview")
async def get_overview():
    df = state["df"]
    if df is None: raise HTTPException(status_code=500, detail="Data not loaded")
    
    return {
        "total_records": len(df),
        "locations": int(df["location"].nunique()),
        "date_range": [str(df.timestamp.min()), str(df.timestamp.max())],
        "stats": df[["PM25", "PM10", "Humidity", "Temperature"]].describe().to_dict()
    }

@app.get("/api/metrics")
async def get_metrics():
    if not state["bundle"]: raise HTTPException(status_code=500, detail="Models not trained")
    return {
        "classification": state["bundle"]["metrics"].to_dict(orient="records"),
        "regression": state["reg"]["metrics"].to_dict(orient="records"),
        "best_classifier": state["bundle"]["best_name"]
    }

@app.post("/api/predict")
async def predict(req: PredictionRequest):
    if not state["bundle"]: raise HTTPException(status_code=500, detail="Models not trained")
    
    try:
        features = {
            "PM25": req.PM25,
            "PM10": req.PM10,
            "Temperature": req.Temperature,
            "Humidity": req.Humidity
        }
        pred, proba = P.predict_one(state["bundle"], req.model_name, features)
        return {"prediction": pred, "probabilities": proba}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
