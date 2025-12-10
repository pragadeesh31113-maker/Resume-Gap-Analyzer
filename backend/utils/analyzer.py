# analyzer.py - Perform detailed resume gap analysis

import json
import re
import requests

def analyze_resume(resume, job_description, api_key):
    """
    Perform a detailed gap analysis between a resume and job description

    Args:
        resume (str): The resume text
        job_description (str): The job description text
        api_key (str): API key for the AI service

    Returns:
        dict: Analysis results
    """
    prompt = f"""
    You are an expert career coach and hiring manager. Perform an objective, detailed gap analysis between this resume and job description.

    JOB DESCRIPTION:
    {job_description}

    RESUME:
    {resume}

    Provide a comprehensive analysis in the following JSON format (respond ONLY with valid JSON, no markdown, no preamble, no explanation):
    {{
      "overallMatch": number (0-100),
      "matchedSkills": [
        {{"skill": "string", "evidence": "string (quote from resume)", "strength": "strong|moderate|weak"}}
      ],
      "missingSkills": [
        {{"skill": "string", "importance": "critical|high|moderate|low", "category": "technical|soft|domain"}}
      ],
      "experienceGaps": [
        {{"gap": "string", "required": "string", "candidate": "string", "impact": "critical|high|moderate|low"}}
      ],
      "strengths": [
        {{"strength": "string", "relevance": "string"}}
      ],
      "recommendations": [
        {{"priority": "immediate|short-term|long-term", "action": "string", "reasoning": "string", "resources": ["string"]}}
      ],
      "interviewTips": ["string"],
      "summary": "string (2-3 sentences)"
    }}"""

    try:
        response = requests.post(
            f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}",
            headers={"Content-Type": "application/json"},
            json={
                "contents": [{"parts": [{"text": prompt}]}],
                "generationConfig": {
                    "temperature": 0.5,
                    "maxOutputTokens": 4096,
                },
                "safetySettings": [
                    {"category": "HARM_CATEGORY_HARASSMENT", "threshold": "BLOCK_NONE"},
                    {"category": "HARM_CATEGORY_HATE_SPEECH", "threshold": "BLOCK_NONE"},
                    {"category": "HARM_CATEGORY_SEXUALLY_EXPLICIT", "threshold": "BLOCK_NONE"},
                    {"category": "HARM_CATEGORY_DANGEROUS_CONTENT", "threshold": "BLOCK_NONE"},
                ],
            },
        )

        if response.status_code != 200:
            raise Exception(response.json().get("error", {}).get("message", "API request failed"))

        data = response.json()
        text = data.get("candidates", [{}])[0].get("content", {}).get("parts", [{}])[0].get("text", "")

        if not text.strip():
            raise ValueError("Empty response from AI")

        return parse_analysis_response(text)

    except Exception as error:
        print("Analysis error:", error)
        raise ValueError("Failed to perform analysis. Please check your API key and input data.")

def parse_analysis_response(text):
    """
    Parse AI response for analysis

    Args:
        text (str): Raw JSON response

    Returns:
        dict: Parsed response
    """
    cleaned = text.strip()
    cleaned = re.sub(r"```json\n?|```", "", cleaned)

    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        # Attempt to repair common JSON issues
        try:
            fixed_content = cleaned

            # Fix missing commas between objects
            fixed_content = re.sub(r"}\s*{", "},{", fixed_content)
            fixed_content = re.sub(r"]\s*\[", "],[", fixed_content)

            # Add missing closing brackets
            open_braces = fixed_content.count("{")
            close_braces = fixed_content.count("}")
            open_brackets = fixed_content.count("[")
            close_brackets = fixed_content.count("]")

            fixed_content += "}" * (open_braces - close_braces)
            fixed_content += "]" * (open_brackets - close_brackets)

            return json.loads(fixed_content)
        except json.JSONDecodeError:
            raise ValueError("Failed to parse AI response even after repair attempts.")