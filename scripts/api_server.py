import asyncio
import sys
import os
import subprocess
import json
import time
from fastapi import FastAPI, UploadFile, File, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "job_description"))
from job_des_fetch import broad_market_scrape

app = FastAPI(title="InsightX Job API", version="1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://rait-acm-kleos-aura-farming.vercel.app",
        "https://*.vercel.app",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "..", "data", "uploads")
FRONTEND_DATA = os.path.join(os.path.dirname(__file__), "..", "outputs", "frontend_data.json")
JOB_RESULTS = os.path.join(os.path.dirname(__file__), "..", "outputs", "job_results.json")
PIPELINE_LOG = os.path.join(os.path.dirname(__file__), ".pipeline_status.json")
os.makedirs(UPLOAD_DIR, exist_ok=True)

class SearchRequest(BaseModel):
    keywords: list[str]


def run_pipeline_task(upload_paths):
    result = subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), "main_pipeline.py"), *upload_paths])
    status = {"running": False, "completed_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "success": result.returncode == 0}
    with open(PIPELINE_LOG, "w") as f:
        json.dump(status, f)


@app.get("/api/health")
async def health():
    return {"status": "ok"}


@app.post("/api/jobs/search")
async def search_jobs(req: SearchRequest):
    if not req.keywords:
        return {"status": "accepted", "keywords": []}
    asyncio.create_task(broad_market_scrape(keywords=req.keywords))
    return {
        "status": "accepted",
        "keywords": req.keywords,
        "message": f"Pipeline started for: {', '.join(req.keywords)}",
    }


@app.get("/api/jobs/status")
async def jobs_status():
    """Return the last cached job results (never triggers a scrape)."""
    if not os.path.exists(JOB_RESULTS):
        return {"status": "no_data", "keywords": [], "jobs": [], "cached_at": None}
    with open(JOB_RESULTS, "r", encoding="utf-8") as f:
        data = json.load(f)
    return {
        "status": "cached",
        "keywords": data.get("keywords", []),
        "jobs": data.get("jobs", []),
        "cached_at": time.strftime(
            "%Y-%m-%dT%H:%M:%SZ", time.gmtime(os.path.getmtime(JOB_RESULTS))
        ),
    }


@app.get("/api/pipeline-status")
async def pipeline_status():
    """Return the status of the last pipeline run."""
    if not os.path.exists(PIPELINE_LOG):
        return {"status": "idle", "running": False, "completed_at": None}
    with open(PIPELINE_LOG, "r") as f:
        return json.load(f)


@app.post("/api/upload")
async def upload_files(background_tasks: BackgroundTasks, files: list[UploadFile] = File(...)):
    saved_paths = []
    for file in files:
        file_path = os.path.join(UPLOAD_DIR, file.filename)
        with open(file_path, "wb") as buffer:
            buffer.write(await file.read())
        saved_paths.append(file_path)
    
    pipeline_status = {"running": True, "completed_at": None, "success": False}
    with open(PIPELINE_LOG, "w") as f:
        json.dump(pipeline_status, f)
    
    background_tasks.add_task(run_pipeline_task, saved_paths)
    
    return {"status": "accepted", "files": [f.filename for f in files]}


@app.get("/api/frontend-data")
async def frontend_data():
    if not os.path.exists(FRONTEND_DATA):
        return {"status": "missing", "data": None}
    with open(FRONTEND_DATA, "r", encoding="utf-8") as f:
        return json.load(f)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8001)
