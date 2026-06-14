Project Structure (updated)

This repository has been reorganized to separate backend, frontend, data and docs.

project-root/
├── backend/        # Python backend: FastAPI entry, services, analysis, requirements
├── frontend/       # React + Vite frontend scaffold
├── data/           # input and output data (CSV, reports)
├── docs/           # documentation (this file)
├── README.md
└── .gitignore

Notes:
- Backend keeps the original ML logic in `backend/services/aqi_pipeline.py`.
- The original Streamlit `app.py` is preserved as `backend/app_streamlit.py`.
- The FastAPI entrypoint is `backend/main.py`.
- Frontend is a Vite + React app in `frontend/` that consumes `/api/*` endpoints.
