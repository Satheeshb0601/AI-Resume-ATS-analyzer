import os
import json
import random
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

client = None
_api_key = os.getenv("OPENAI_API_KEY", "")
if _api_key and not _api_key.startswith("sk-your"):
    client = OpenAI(api_key=_api_key)

# ─────────────────────────────────────────────
#  MOCK DATA — used when no API key is present
# ─────────────────────────────────────────────
MOCK_RESULT = {
    "ats_score": 72,
    "summary": (
        "Your resume demonstrates solid technical foundations with clear project experience. "
        "While your core skills are well-presented, adding quantifiable achievements and "
        "aligning your language with common ATS keywords will significantly boost your score."
    ),
    "strengths": [
        "Clear project descriptions",
        "Relevant technical skills listed",
        "Educational background well-presented",
        "Good use of action verbs",
    ],
    "missing_skills": [
        "Docker / Kubernetes",
        "CI/CD pipelines",
        "Cloud platforms (AWS / GCP / Azure)",
        "System design experience",
        "Unit testing frameworks",
        "Agile / Scrum methodology",
    ],
    "improvements": [
        "Add quantifiable metrics to achievements (e.g., 'Reduced load time by 40%')",
        "Include a concise professional summary at the top",
        "Tailor keywords to match the target job description",
        "Add links to GitHub, LinkedIn, or portfolio",
        "Use consistent date formatting throughout",
        "Remove personal information like DOB and marital status",
        "Keep resume to 1-2 pages maximum",
    ],
    "best_roles": [
        {"role": "Software Engineer", "match_percentage": 85},
        {"role": "Full Stack Developer", "match_percentage": 78},
        {"role": "Backend Developer", "match_percentage": 74},
        {"role": "Data Engineer", "match_percentage": 61},
        {"role": "DevOps Engineer", "match_percentage": 45},
    ],
}

# ─────────────────────────────────────────────
#  PROMPT TEMPLATE
# ─────────────────────────────────────────────
SYSTEM_PROMPT = """You are an expert ATS (Applicant Tracking System) resume analyzer and career coach.
Analyze the provided resume and return a structured JSON object with the following fields:

{
  "ats_score": <integer 0-100, how well the resume passes ATS filters>,
  "summary": "<2-3 sentence executive summary of the resume's overall quality>",
  "strengths": ["<strength 1>", "<strength 2>", ...],
  "missing_skills": ["<skill 1>", "<skill 2>", ...],
  "improvements": ["<actionable improvement 1>", "<actionable improvement 2>", ...],
  "best_roles": [
    {"role": "<job title>", "match_percentage": <integer 0-100>},
    ...
  ]
}

Rules:
- ats_score: Be realistic. 50-65 is average, 80+ is excellent.
- strengths: List 3-6 genuine strengths found in the resume.
- missing_skills: List 4-8 skills commonly required for the target roles that are absent.
- improvements: List 5-8 specific, actionable improvements.
- best_roles: List 4-6 job roles sorted by match percentage descending.
- Return ONLY valid JSON, no markdown, no extra text.
"""


def build_user_prompt(resume_text: str, job_description: str = "") -> str:
    prompt = f"RESUME:\n{resume_text}\n"
    if job_description and job_description.strip():
        prompt += f"\nTARGET JOB DESCRIPTION:\n{job_description}\n"
        prompt += "\nPlease also evaluate the resume against this specific job description."
    return prompt


# ─────────────────────────────────────────────
#  MAIN ANALYZER
# ─────────────────────────────────────────────
def analyze_resume(resume_text: str, job_description: str = "") -> dict:
    """
    Analyze a resume using OpenAI GPT-4o.
    Falls back to realistic mock data if no API key is configured.
    """
    if client is None:
        # No API key — return mock data with slight randomization for realism
        mock = dict(MOCK_RESULT)
        mock["ats_score"] = random.randint(62, 78)
        mock["best_roles"] = [
            {**r, "match_percentage": max(10, r["match_percentage"] + random.randint(-5, 5))}
            for r in MOCK_RESULT["best_roles"]
        ]
        return mock

    try:
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": build_user_prompt(resume_text, job_description)},
            ],
            response_format={"type": "json_object"},
            temperature=0.3,
            max_tokens=2000,
        )
        raw = response.choices[0].message.content
        return json.loads(raw)
    except json.JSONDecodeError as e:
        raise ValueError(f"AI returned invalid JSON: {e}")
    except Exception as e:
        raise RuntimeError(f"OpenAI API error: {e}")
