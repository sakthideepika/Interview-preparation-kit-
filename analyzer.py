import json
import os
from typing import Any

import fitz
from groq import Groq  # 1. Changed import

# 2. Initialize Groq Client
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

def extract_text_from_pdf(pdf_path: str) -> str:
    doc = fitz.open(pdf_path)
    text_parts = []
    for page in doc:
        text_parts.append(page.get_text())
    doc.close()
    return "\n".join(text_parts).strip()

RESUME_ANALYSIS_PROMPT = """You are an expert career coach and technical recruiter. Analyze the following resume against the given Job Description (JD) / Role.

## Job Description / Role
{job_description}

## Resume Content
{resume_text}

## Your Task
1. **Match Score**: Assign a numeric score from 0 to 100.
2. **Gaps**: List 3 to 5 specific technical or soft-skill gaps.
3. **Suggestions**: Provide one improvement suggestion for each gap.
4. **Interview Questions**: Generate 3 to 5 tailored questions based on gaps.

## Output Format (strict JSON only)
Return ONLY a single valid JSON object. No markdown, no "Here is the JSON", no extra text.

{{
  "match_score": <number>,
  "gaps": ["gap1", "gap2"],
  "suggestions": ["sug1", "sug2"],
  "interview_questions": ["q1", "q2"]
}}
"""

def _parse_json_from_response(text: str) -> dict[str, Any]:
    text = text.strip()
    # Remove markdown code blocks if present
    if "```json" in text:
        text = text.split("```json")[1].split("```")[0].strip()
    elif "```" in text:
        text = text.split("```")[1].split("```")[0].strip()
    return json.loads(text)

def analyze_resume(resume_text: str, job_description: str) -> dict[str, Any]:
    if not resume_text.strip():
        return {
            "match_score": 0,
            "gaps": ["Resume text is empty."],
            "suggestions": ["Upload a valid PDF resume."],
            "interview_questions": [],
        }

    prompt = RESUME_ANALYSIS_PROMPT.format(
        job_description=job_description,
        resume_text=resume_text[:12000], 
    )

    try:
        # 3. Groq API Call
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile", # High reasoning model
            messages=[
                {"role": "system", "content": "You are a helpful assistant that outputs only JSON."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.3,
            response_format={"type": "json_object"} # 4. Forces JSON output
        )

        raw = response.choices[0].message.content
        data = _parse_json_from_response(raw)
        
    except Exception as e:
        print(f"Error calling Groq: {e}")
        data = {
            "match_score": 0,
            "gaps": ["Analysis failed."],
            "suggestions": ["Check your Groq API key or connection."],
            "interview_questions": [],
        }

    return {
        "match_score": int(data.get("match_score", 0)),
        "gaps": list(data.get("gaps", [])),
        "suggestions": list(data.get("suggestions", [])),
        "interview_questions": list(data.get("interview_questions", [])),
    }

def generate_questions_only(resume_text: str, job_description: str, num_questions: int = 5) -> list[str]:
    full = analyze_resume(resume_text, job_description)
    questions = full.get("interview_questions", [])
    return questions[: max(3, min(5, num_questions))]