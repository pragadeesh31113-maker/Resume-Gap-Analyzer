from fastapi import FastAPI, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import sys
import os

# Add parent directory to path for imports
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from utils.file_parser import extract_text_from_file
from utils.bullet_rewriter import rewrite_bullet_point
from utils.interview_prep import (
    generate_interview_context,
    start_interview,
    continue_interview,
    generate_interview_summary
)
from utils.analyzer import analyze_resume
from utils.url_scraper import extract_job_from_url
from dotenv import load_dotenv
from typing import List, Dict, Any
from pydantic import BaseModel

# Load environment variables
load_dotenv()

app = FastAPI(title="Resume Gap Analyzer API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],  # Vite default ports
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models for request validation
class InterviewContext(BaseModel):
    analysis: Dict[Any, Any]

class ContinueInterviewRequest(BaseModel):
    context: str
    conversation_history: List[Dict[str, str]]
    user_answer: str
    question_number: int

class InterviewSummaryRequest(BaseModel):
    context: str
    conversation_history: List[Dict[str, str]]

@app.get("/")
def read_root():
    return {"message": "Welcome to the Resume Gap Analyzer API!", "status": "running"}

@app.get("/health")
def health_check():
    return {"status": "healthy", "api_keys_configured": {
        "analyzer": bool(os.getenv("GEMINI_API_KEY_ANALYZER")),
        "interview": bool(os.getenv("GEMINI_API_KEY_INTERVIEW")),
        "rewriter": bool(os.getenv("GEMINI_API_KEY_REWRITER"))
    }}

@app.post("/extract-text/")
async def extract_text(file: UploadFile):
    try:
        content = await file.read()
        temp_path = f"temp_{file.filename}"
        with open(temp_path, "wb") as f:
            f.write(content)
        extracted_text = extract_text_from_file(temp_path)
        # Clean up temp file
        if os.path.exists(temp_path):
            os.remove(temp_path)
        return {"extracted_text": extracted_text}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/analyze-resume/")
async def analyze(resume: str = Form(...), job_description: str = Form(...)):
    try:
        api_key = os.getenv("GEMINI_API_KEY_ANALYZER")
        if not api_key:
            raise HTTPException(status_code=500, detail="Analyzer API key not configured")
        
        analysis = analyze_resume(resume, job_description, api_key)
        return analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/rewrite-bullet/")
async def rewrite_bullet(original_bullet: str = Form(...), job_description: str = Form(...)):
    try:
        api_key = os.getenv("GEMINI_API_KEY_REWRITER")
        if not api_key:
            raise HTTPException(status_code=500, detail="Rewriter API key not configured")
        
        rewritten = rewrite_bullet_point(original_bullet, job_description, api_key)
        return rewritten
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/generate-interview-context/")
async def generate_context(request: InterviewContext):
    try:
        context = generate_interview_context(request.analysis)
        return {"context": context}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/start-interview/")
async def start_interview_endpoint(context: str = Form(...)):
    try:
        api_key = os.getenv("GEMINI_API_KEY_INTERVIEW")
        if not api_key:
            raise HTTPException(status_code=500, detail="Interview API key not configured")
        
        result = start_interview(context, api_key)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/continue-interview/")
async def continue_interview_endpoint(request: ContinueInterviewRequest):
    try:
        api_key = os.getenv("GEMINI_API_KEY_INTERVIEW")
        if not api_key:
            raise HTTPException(status_code=500, detail="Interview API key not configured")
        
        result = continue_interview(
            request.context,
            request.conversation_history,
            request.user_answer,
            request.question_number,
            api_key
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/interview-summary/")
async def interview_summary_endpoint(request: InterviewSummaryRequest):
    try:
        api_key = os.getenv("GEMINI_API_KEY_INTERVIEW")
        if not api_key:
            raise HTTPException(status_code=500, detail="Interview API key not configured")
        
        result = generate_interview_summary(
            request.context,
            request.conversation_history,
            api_key
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/extract-job/")
async def extract_job(url: str = Form(...)):
    try:
        api_key = os.getenv("GEMINI_API_KEY_ANALYZER")
        if not api_key:
            raise HTTPException(status_code=500, detail="Analyzer API key not configured")
        
        job_description = extract_job_from_url(url, api_key)
        return {"job_description": job_description}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))