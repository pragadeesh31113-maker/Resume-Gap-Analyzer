# interview_prep.py - AI Mock Interview Logic

import json
import requests
from urllib.parse import urlparse

def generate_interview_context(analysis):
    """
    Generate interview context from gap analysis

    Args:
        analysis (dict): The gap analysis results

    Returns:
        str: Structured context for interview
    """
    context = {
        "role": extract_role_from_analysis(analysis),
        "criticalGaps": [
            s["skill"] for s in analysis.get("missingSkills", [])
            if s.get("importance") in ["critical", "high"]
        ][:5],
        "experienceGaps": [
            g["gap"] for g in analysis.get("experienceGaps", [])
        ][:3],
        "strengths": [
            s["strength"] for s in analysis.get("strengths", [])
        ][:3],
        "matchScore": analysis.get("overallMatch", 0),
    }

    return f"""
INTERVIEW CONTEXT:
- Target Role: {context['role']}
- Match Score: {context['matchScore']}%
- Critical Missing Skills: {', '.join(context['criticalGaps']) or 'None identified'}
- Experience Gaps: {', '.join(context['experienceGaps']) or 'None identified'}
- Candidate Strengths: {', '.join(context['strengths']) or 'Various'}

INTERVIEW STRATEGY:
{'Focus on validating strengths and exploring depth of experience.' if context['matchScore'] >= 70 else 'Focus on addressing gaps while highlighting transferable skills.'}
"""

def extract_role_from_analysis(analysis):
    """
    Extract likely role from analysis context

    Args:
        analysis (dict): The gap analysis results

    Returns:
        str: Likely role
    """
    skills = " ".join([s["skill"] for s in analysis.get("matchedSkills", [])]).lower()

    if "react" in skills or "frontend" in skills:
        return "Frontend Developer"
    elif "python" in skills or "data" in skills:
        return "Data Analyst/Scientist"
    elif "full stack" in skills or "node" in skills:
        return "Full Stack Developer"
    else:
        return "Software Developer"

def call_interview_api(prompt, conversation_history, api_key):
    """
    Call Gemini API for interview interactions

    Args:
        prompt (str): System prompt with instructions
        conversation_history (list): Previous messages for context
        api_key (str): Gemini API key

    Returns:
        dict: Parsed JSON response
    """
    try:
        contents = [{"parts": [{"text": prompt}]}]

        # Only add last 2 exchanges for context (reduce token usage)
        recent_history = conversation_history[-4:]
        for msg in recent_history:
            contents.append({
                "role": "model" if msg["role"] == "ai" else "user",
                "parts": [{"text": msg["content"]}]
            })

        response = requests.post(
            f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}",
            headers={"Content-Type": "application/json"},
            json={
                "contents": contents,
                "generationConfig": {
                    "temperature": 0.8,
                    "maxOutputTokens": 512,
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
            raise Exception(response.json().get("error", {}).get("message", "Interview API request failed"))

        data = response.json()

        # Check for safety filter blocking
        if data.get("candidates", [{}])[0].get("finishReason") == "SAFETY":
            return {
                "message": "Let's move on to the next question. Can you tell me about a project you're proud of?",
                "questionType": "behavioral",
                "focusArea": "project experience",
                "feedback": "",
                "done": False,
            }

        text = data.get("candidates", [{}])[0].get("content", {}).get("parts", [{}])[0].get("text", "")

        if not text.strip():
            return {
                "message": "Could you elaborate on your experience with this technology?",
                "questionType": "technical",
                "focusArea": "technical depth",
                "feedback": "",
                "done": False,
            }

        return parse_json_response(text)

    except Exception as error:
        return {
            "message": "Tell me about a challenge you faced in your previous role and how you handled it.",
            "questionType": "behavioral",
            "focusArea": "problem solving",
            "feedback": "",
            "done": False,
        }

def parse_json_response(text):
    """
    Parse JSON from AI response (handles markdown wrapping and incomplete JSON)

    Args:
        text (str): Raw JSON response

    Returns:
        dict: Parsed JSON response
    """
    cleaned = text.strip()
    cleaned = cleaned.replace("```json\n", "").replace("```", "")

    json_start = cleaned.find("{")
    json_end = cleaned.rfind("}") + 1

    if json_start != -1 and json_end > json_start:
        cleaned = cleaned[json_start:json_end]

    try:
        parsed = json.loads(cleaned)
        return {
            "message": parsed.get("message", ""),
            "questionType": parsed.get("questionType", "general"),
            "focusArea": parsed.get("focusArea", "general discussion"),
            "feedback": parsed.get("feedback", ""),
            "done": parsed.get("done", False),
            **parsed,
        }
    except:
        return {
            "message": text or "Could you tell me more about your background?",
            "questionType": "general",
            "focusArea": "general discussion",
            "feedback": "",
            "done": False,
        }

def format_conversation_history(history):
    """
    Format conversation history for prompt

    Args:
        history (list): Conversation history

    Returns:
        str: Formatted conversation history
    """
    return "\n\n".join(
        [f"{'INTERVIEWER' if msg['role'] == 'ai' else 'CANDIDATE'}: {msg['content']}" for msg in history]
    )

def start_interview(context, api_key):
    """
    Generate initial interview question

    Args:
        context (str): Interview context from generate_interview_context
        api_key (str): Gemini API key

    Returns:
        dict: First question and interviewer persona
    """
    prompt = f"""You are a professional interviewer. Start a job interview.

{context}

Task: Greet the candidate warmly and ask your FIRST question based on their profile gaps.

CRITICAL: Respond ONLY in this JSON format (no extra text):
{{"message":"your greeting and first question","questionType":"behavioral","focusArea":"relevant skill"}}

Example:
{{"message":"Hello! Thanks for taking the time today. I see you have web development experience but are transitioning to data analysis. What drew you to this field?","questionType":"behavioral","focusArea":"career motivation"}}"""

    return call_interview_api(prompt, [], api_key)

def continue_interview(context, conversation_history, user_answer, question_number, api_key):
    """
    Continue interview conversation

    Args:
        context (str): Interview context
        conversation_history (list): Previous messages
        user_answer (str): User's latest answer
        question_number (int): Current question number
        api_key (str): Gemini API key

    Returns:
        dict: AI response with feedback and next question
    """
    is_last_question = question_number >= 5

    prompt = f"""You are an interviewer. Review the candidate's answer and {'close the interview' if is_last_question else 'ask next question'}.

CANDIDATE ANSWERED: "{user_answer}"

Task: {'Thank them and wrap up professionally.' if is_last_question else 'Give brief feedback (1 sentence) and ask next question based on gaps.'}

CRITICAL: Respond ONLY in this JSON format:
{{"feedback":"brief feedback","message":"{'closing' if is_last_question else 'next question'}","questionType":"{'closing' if is_last_question else 'behavioral'}","focusArea":"topic","done":{str(is_last_question).lower()}}}

Example:
{{"feedback":"Good explanation of the basics.","message":"Can you share an example of when you used SQL in a project?","questionType":"technical","focusArea":"SQL experience","done":false}}"""

    return call_interview_api(prompt, conversation_history, api_key)

def generate_interview_summary(context, conversation_history, api_key):
    """
    Generate final interview summary

    Args:
        context (str): Interview context
        conversation_history (list): Complete conversation
        api_key (str): Gemini API key

    Returns:
        dict: Final summary with scores and recommendations
    """
    prompt = f"""You are an interview evaluator. Review this interview transcript and provide a comprehensive assessment.

{context}

FULL INTERVIEW TRANSCRIPT:
{format_conversation_history(conversation_history)}

Provide a detailed evaluation in this EXACT JSON format (no markdown):
{{
  "overallScore": number (0-100),
  "communicationScore": number (0-100),
  "technicalScore": number (0-100),
  "strengths": [
    "specific strength observed with example"
  ],
  "areasForImprovement": [
    "specific area with actionable advice"
  ],
  "standoutMoments": [
    "impressive moments from the interview"
  ],
  "recommendations": [
    "specific action to improve interview skills"
  ],
  "summary": "2-3 sentence overall assessment"
}}"""

    try:
        response = requests.post(
            f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}",
            headers={"Content-Type": "application/json"},
            json={
                "contents": [{"parts": [{"text": prompt}]}],
                "generationConfig": {
                    "temperature": 0.7,
                    "maxOutputTokens": 4096,
                },
            },
        )

        if response.status_code != 200:
            raise Exception("Failed to generate interview summary")

        data = response.json()
        text = data.get("candidates", [{}])[0].get("content", {}).get("parts", [{}])[0].get("text", "")

        return parse_json_response(text)

    except Exception as error:
        print("Interview summary error:", error)
        raise ValueError("Failed to generate interview summary")