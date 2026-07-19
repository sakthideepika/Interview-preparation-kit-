import os
import shutil
import tempfile
import uuid  # Added for unique files
from pathlib import Path
 # Added for security
from dotenv import load_dotenv
load_dotenv()   
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from analyzer import analyze_resume, extract_text_from_pdf, generate_questions_only

# Load environment variables (API Keys)


app = FastAPI(title="AI Interview Prep Kit API", version="1.0.0")

# CORS remains correct
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = Path(tempfile.gettempdir()) / "interview_app_uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

@app.get("/health")
async def health():
    return {"status": "ok"}

@app.post("/analyze-resume")
async def analyze_resume_endpoint(
    file: UploadFile = File(...),
    job_description: str = Form(..., description="Job Description or Role"),
):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Please upload a PDF file.")

    path = None
    try:
        # Using UUID to prevent file collisions
        path = UPLOAD_DIR / f"{uuid.uuid4()}_{file.filename}"
        with open(path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        text = extract_text_from_pdf(str(path))
        report = analyze_resume(text, job_description)
        return report
    except Exception as e:
        # Log the error for debugging
        print(f"Error: {e}") 
        raise HTTPException(status_code=500, detail="An error occurred during analysis.")
    finally:
        if path and path.exists():
            path.unlink()

# ... generate_questions_endpoint follows the same pattern ...
