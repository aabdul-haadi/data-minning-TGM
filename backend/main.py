"""
main.py — FastAPI entry point for the AirIoT Intelligence Dashboard.

Start with:
    uvicorn backend.main:app --reload --port 8000
"""
import os, sys, logging, asyncio, threading
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel

# ── Logging ───────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)

# ── Paths ─────────────────────────────────────────────────────────────────────
BASE_DIR    = os.path.dirname(os.path.abspath(__file__))
FIGURES_DIR = os.path.normpath(os.path.join(BASE_DIR, "..", "outputs", "figures"))

# Make sure the backend services package is importable
sys.path.insert(0, BASE_DIR)

try:
    import services.aqi_pipeline as P
    _pipeline_ok = True
except Exception as _err:
    logger.error(f"Could not import aqi_pipeline: {_err}")
    P = None                                        # type: ignore[assignment]
    _pipeline_ok = False

# ── Shared state (written by background thread, read by endpoints) ────────────
_state: dict = {
    "status": "starting",   # starting | initializing | ready | failed
    "error":  None,
    "df":     None,
    "bundle": None,
    "reg":    None,
}


# ── Background training thread ────────────────────────────────────────────────
def _training_worker() -> None:
    """
    Runs in a daemon thread so it NEVER blocks uvicorn's event loop.
    Uses fast=True (sampled CSV loading) so it completes in ~30-60 s.
    """
    logger.info("Training thread started.")
    _state["status"] = "initializing"
    try:
        if not _pipeline_ok:
            raise RuntimeError("aqi_pipeline could not be imported.")

        # ── Step 1: load data (sampled) ───────────────────────────────────
        logger.info("Loading data (fast-sampled mode)…")
        df = P.load_and_prepare(fast=True)

        if df is None or df.empty:
            raise ValueError(
                "No data loaded — ensure the data/ folder contains .csv files."
            )
        logger.info(
            f"Data loaded: {len(df):,} rows across "
            f"{df['location'].nunique()} locations."
        )
        _state["df"] = df

        # ── Step 2: train classifiers ──────────────────────────────────────
        logger.info("Training classifiers…")
        bundle = P.train_models(df)
        _state["bundle"] = bundle
        logger.info(f"Classifiers ready. Best: {bundle['best_name']}")

        # ── Step 3: train regressors ───────────────────────────────────────
        logger.info("Training regressors…")
        reg = P.train_regression(df)
        _state["reg"] = reg
        logger.info(f"Regressors ready. Best: {reg['best']}")

        _state["status"] = "ready"
        logger.info("AirIoT system is READY.")

    except Exception as exc:
        _state["error"]  = str(exc)
        _state["status"] = "failed"
        logger.error(f"Training thread failed: {exc}", exc_info=True)


# ── Lifespan ──────────────────────────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    t = threading.Thread(target=_training_worker, name="AirIoT-Training", daemon=True)
    t.start()
    yield
    # On shutdown: thread is daemon so it exits automatically


# ── App ───────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="Air Quality IoT API",
    version="1.0.0",
    description="AirIoT Intelligence Dashboard — ML-based air quality analysis",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Health ────────────────────────────────────────────────────────────────────
@app.get("/api/health", tags=["System"])
async def health_check():
    return {
        "status":  _state["status"],
        "version": "1.0.0",
        "error":   _state["error"],
    }


# ── Predict ───────────────────────────────────────────────────────────────────
class PredictionRequest(BaseModel):
    PM25:        float
    PM10:        float
    Temperature: float
    Humidity:    float
    model_name:  str = "Random Forest"


@app.post("/api/predict", tags=["ML"])
async def predict(req: PredictionRequest):
    if not _state.get("bundle"):
        raise HTTPException(503, detail="Models not ready — please wait for initialization.")
    try:
        features = {
            "PM25":        req.PM25,
            "PM10":        req.PM10,
            "Temperature": req.Temperature,
            "Humidity":    req.Humidity,
        }
        pred, proba = P.predict_one(_state["bundle"], req.model_name, features)
        return {"prediction": pred, "probabilities": proba}
    except KeyError:
        available = list(_state["bundle"]["models"].keys())
        raise HTTPException(400, detail=f"Unknown model '{req.model_name}'. Available: {available}")
    except Exception as exc:
        raise HTTPException(400, detail=str(exc))


# ── Overview ──────────────────────────────────────────────────────────────────
@app.get("/api/overview", tags=["Data"])
async def get_overview():
    df = _state.get("df")
    if df is None:
        raise HTTPException(503, detail="Data still loading — please try again shortly.")
    return {
        "total_records": len(df),
        "locations":     int(df["location"].nunique()),
        "date_range":    [
            str(df["timestamp"].min()) if not df.empty else "",
            str(df["timestamp"].max()) if not df.empty else "",
        ],
        "stats": df[["PM25", "PM10", "Humidity", "Temperature"]].describe().to_dict(),
    }


# ── Explore ───────────────────────────────────────────────────────────────────
@app.get("/api/explore", tags=["Data"])
async def get_explore():
    df = _state.get("df")
    if df is None:
        raise HTTPException(503, detail="Data still loading — please try again shortly.")
    sample = df.sample(min(1000, len(df)), random_state=42).to_dict(orient="records")
    corr   = df[["PM25", "PM10", "Humidity", "Temperature"]].corr().to_dict()
    return {"sample": sample, "correlations": corr}


# ── Classifiers ───────────────────────────────────────────────────────────────
@app.get("/api/classifiers", tags=["ML"])
async def get_classifiers():
    bundle = _state.get("bundle")
    if not bundle:
        raise HTTPException(503, detail="Classifiers still training.")
    imp = bundle.get("importances")
    return {
        "metrics":     bundle["metrics"].to_dict(orient="records"),
        "best_model":  bundle["best_name"],
        "importances": imp.to_dict(orient="records") if imp is not None else [],
    }


# ── Regression ────────────────────────────────────────────────────────────────
@app.get("/api/regression", tags=["ML"])
async def get_regression():
    reg = _state.get("reg")
    if not reg:
        raise HTTPException(503, detail="Regression model still training.")
    return {
        "regression": reg["metrics"].to_dict(orient="records"),
        "best_model": reg["best"],
    }


# ── Per-Location ──────────────────────────────────────────────────────────────
@app.get("/api/per-location", tags=["ML"])
async def get_per_location():
    bundle = _state.get("bundle")
    if not bundle:
        raise HTTPException(503, detail="Models still training.")
    try:
        df_loc = P.per_location_accuracy(bundle)
        return {"data": df_loc.sort_values("Accuracy", ascending=False).to_dict(orient="records")}
    except Exception as exc:
        raise HTTPException(500, detail=str(exc))


# ── Figures ───────────────────────────────────────────────────────────────────
@app.get("/api/figures/{filename}", tags=["Assets"])
async def get_figure(filename: str):
    safe = os.path.basename(filename)                  # strip any path components
    path = os.path.normpath(os.path.join(FIGURES_DIR, safe))

    # Path-traversal guard
    if not path.startswith(os.path.normpath(FIGURES_DIR)):
        raise HTTPException(400, detail="Invalid filename.")

    if not os.path.isfile(path):
        raise HTTPException(
            404,
            detail=(
                f"Figure '{safe}' not found. "
                "Run  python backend/air_quality_analysis.py  to generate all figures."
            ),
        )
    return FileResponse(path, media_type="image/png")


# ── Dev runner ────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=False)
