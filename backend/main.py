from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import traceback

from resume_parser import extract_text
from ai_analyzer import analyze_resume

app = FastAPI(title="AI Resume Analyzer", version="1.0.0")

# Allow React dev server to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"message": "AI Resume Analyzer API is running 🚀"}


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/api/analyze")
async def analyze(
    file: UploadFile = File(...),
    job_description: str = Form(default=""),
):
    """
    Analyze a resume file (PDF or DOCX).
    Optionally accepts a job description to compare against.
    """
    # Validate file type
    allowed_types = {
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/msword",
    }
    content_type = file.content_type or ""
    filename = file.filename or ""

    is_allowed = (
        content_type in allowed_types
        or filename.lower().endswith(".pdf")
        or filename.lower().endswith(".docx")
        or filename.lower().endswith(".doc")
    )

    if not is_allowed:
        raise HTTPException(
            status_code=400,
            detail="Invalid file type. Please upload a PDF or DOCX resume.",
        )

    # Validate file size (max 5MB)
    file_bytes = await file.read()
    if len(file_bytes) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File too large. Maximum size is 5MB.")

    if not file_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    try:
        # Step 1: Extract text from resume
        resume_text = extract_text(file_bytes, filename)
        if not resume_text or len(resume_text.strip()) < 50:
            raise HTTPException(
                status_code=422,
                detail="Could not extract meaningful text from the resume. Please ensure the file is not scanned/image-based.",
            )

        # Step 2: Analyze with AI
        result = analyze_resume(resume_text, job_description)

        return JSONResponse(content={
            "success": True,
            "filename": filename,
            "char_count": len(resume_text),
            "data": result,
        })

    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")
