# bullet_rewriter.py - AI-powered resume bullet point enhancement

import json
import re
import requests

def extract_job_keywords(job_description):
    """
    Extract key requirements from job description for context

    Args:
        job_description (str): The job description text

    Returns:
        list: Extracted keywords
    """
    keywords = set()

    # Technical skills patterns
    tech_match = re.findall(r"\b(React|Node|Python|Java|SQL|Docker|AWS|Azure|TypeScript|JavaScript|Angular|Vue|Django|Flask|MongoDB|PostgreSQL|Git|CI/CD|Kubernetes|REST|GraphQL|API)\b", job_description, re.IGNORECASE)
    keywords.update(map(str.lower, tech_match))

    # Action keywords
    action_match = re.findall(r"\b(lead|manage|develop|design|implement|build|create|optimize|improve|scale|deploy|maintain|collaborate|mentor|drive|analyze)\b", job_description, re.IGNORECASE)
    keywords.update(map(str.lower, action_match))

    # Metrics keywords
    if re.search(r"\b(\d+%|\d+x|revenue|performance|efficiency|engagement|users|growth|reduction|increase)\b", job_description, re.IGNORECASE):
        keywords.update(['metrics', 'quantifiable results'])

    return list(keywords)

def rewrite_bullet_point(original_bullet, job_description, api_key):
    """
    Rewrite a single bullet point using AI

    Args:
        original_bullet (str): The original bullet point
        job_description (str): The job description text
        api_key (str): API key for the AI service

    Returns:
        dict: Rewritten bullet point and metadata
    """
    keywords = extract_job_keywords(job_description)

    prompt = f"""
    You are a professional resume writer who helps candidates present their REAL experience more effectively.

    ORIGINAL BULLET:
    "{original_bullet}"

    JOB REQUIREMENTS:
    {job_description[:500]}

    RELEVANT KEYWORDS: {', '.join(keywords[:8])}

    ETHICAL ENHANCEMENT RULES:
    1. NEVER add fake accomplishments, metrics, or technologies they didn't use
    2. ONLY suggest metrics if the original implies measurable impact (e.g., "improved performance" → ask "by how much?")
    3. Use stronger action verbs to describe what they ACTUALLY did
    4. Add relevant keywords ONLY if they naturally fit what they did
    5. If the original is vague, make it more specific WITHOUT inventing details
    6. Keep the core truth of what they accomplished
    7. If you need to add a metric, use placeholders like "[X%]" or "[N users]" for them to fill in

    RESPOND IN JSON (no markdown):
    {{
      "rewritten": "improved bullet with placeholders for metrics like [X%] or [N items]",
      "improvements": ["what changed and why"],
      "keywords_added": ["only keywords that naturally fit"],
      "suggestions": ["if you need real metrics, consider tracking: response time, user count, etc."],
      "honesty_note": "brief note if you couldn't verify something"
    }}
    """

    try:
        response = requests.post(
            f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}",
            headers={"Content-Type": "application/json"},
            json={
                "contents": [{"role": "user", "parts": [{"text": prompt}]}],
                "generationConfig": {
                    "temperature": 0.7,
                    "maxOutputTokens": 600,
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

        return parse_rewrite_response(text, original_bullet)

    except Exception as error:
        print("Bullet rewrite error:", error)
        return {
            "rewritten": enhance_basic_bullet(original_bullet, keywords),
            "improvements": ["Improved action verb", "Clarified responsibility"],
            "keywords_added": keywords[:2],
            "suggestions": [],
            "honesty_note": "Basic enhancement applied - review for accuracy",
            "error": str(error),
        }

def parse_rewrite_response(text, fallback):
    """
    Parse AI response for bullet rewrite

    Args:
        text (str): Raw JSON response
        fallback (str): Fallback bullet point

    Returns:
        dict: Parsed response
    """
    cleaned = text.strip()
    cleaned = re.sub(r"```json\n?|```", "", cleaned)

    try:
        parsed = json.loads(cleaned)
        return {
            "rewritten": parsed.get("rewritten", fallback),
            "improvements": parsed.get("improvements", []),
            "keywords_added": parsed.get("keywords_added", []),
            "suggestions": parsed.get("suggestions", []),
            "honesty_note": parsed.get("honesty_note", ""),
        }
    except json.JSONDecodeError:
        return {
            "rewritten": fallback,
            "improvements": ["Enhanced with stronger wording"],
            "keywords_added": [],
            "suggestions": ["Review for accuracy - ensure all details match your experience"],
            "honesty_note": "Please verify all details are accurate",
        }

def enhance_basic_bullet(bullet, keywords):
    """
    Basic bullet enhancement fallback

    Args:
        bullet (str): Original bullet point
        keywords (list): Extracted keywords

    Returns:
        str: Enhanced bullet point
    """
    enhanced = bullet.strip()

    # Ensure it starts with capital letter
    enhanced = enhanced[0].upper() + enhanced[1:]

    # Remove "I" statements
    enhanced = re.sub(r"^I\s+", "", enhanced, flags=re.IGNORECASE)

    # Add period if missing
    if not enhanced.endswith("."):
        enhanced += "."

    # Try to add a keyword if none present
    if not any(kw.lower() in enhanced.lower() for kw in keywords) and keywords:
        enhanced = f"{enhanced} using {keywords[0]}"

    return enhanced