# url_scraper.py - Extract job descriptions from URLs using AI

import requests
from urllib.parse import urlparse

def extract_job_from_url(url, api_key):
    """
    Extract job description from a URL using Gemini AI

    Args:
        url (str): Job posting URL (LinkedIn, Indeed, etc.)
        api_key (str): Gemini API key

    Returns:
        str: Extracted job description
    """
    # Validate URL format
    if not is_valid_url(url):
        raise ValueError("Please enter a valid URL (must start with http:// or https://)")

    # Create prompt for AI to extract job details
    prompt = f"""
    You are a job description extractor. Visit this URL and extract the job posting details:

    URL: {url}

    Extract and format the following information in a clean, structured way:

    JOB TITLE:
    [Extract the job title]

    COMPANY:
    [Extract company name]

    LOCATION:
    [Extract location/remote info]

    REQUIREMENTS:
    [List all requirements, qualifications, must-haves]

    RESPONSIBILITIES:
    [List all job responsibilities and duties]

    PREFERRED SKILLS:
    [List nice-to-have skills if mentioned]

    ABOUT THE ROLE:
    [Any additional context about the position]

    Format this as a clear, well-structured job description that can be used for resume gap analysis. Include all relevant details but remove boilerplate text like "Apply now" or company promotional content.
    """

    try:
        response = requests.post(
            f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}",
            headers={"Content-Type": "application/json"},
            json={
                "contents": [
                    {
                        "parts": [
                            {"text": prompt}
                        ]
                    }
                ],
                "generationConfig": {
                    "temperature": 0.3,  # Lower temperature for factual extraction
                    "maxOutputTokens": 4096,
                }
            }
        )

        if response.status_code != 200:
            error = response.json()
            raise Exception(error.get("error", {}).get("message", "Failed to fetch job description"))

        data = response.json()
        text = data.get("candidates", [{}])[0].get("content", {}).get("parts", [{}])[0].get("text", "")

        if not text or text.strip() == "":
            raise ValueError("Could not extract job description from URL. Please try copying the text manually.")

        return text.strip()

    except Exception as error:
        print("URL extraction error:", error)

        # Provide helpful error messages based on error type
        if "429" in str(error) or "Quota exceeded" in str(error):
            raise ValueError("Rate limit reached (429). Please wait a minute or rotate your API key.")
        elif "API key" in str(error):
            raise ValueError("API key issue. Please check your .env file.")
        elif "fetch" in str(error):
            raise ValueError("Network error. Please check your internet connection.")
        else:
            raise ValueError(str(error) or "Failed to extract job description from URL")

def is_valid_url(url):
    """
    Validate URL format

    Args:
        url (str): URL to validate

    Returns:
        bool: True if valid
    """
    try:
        parsed = urlparse(url)
        return parsed.scheme in ("http", "https")
    except:
        return False

def detect_job_site(url):
    """
    Detect if URL is from a known job site

    Args:
        url (str): URL to check

    Returns:
        str | None: Site name or None
    """
    lower_url = url.lower()

    if "linkedin.com/jobs" in lower_url:
        return "LinkedIn"
    if "indeed.com" in lower_url:
        return "Indeed"
    if "glassdoor.com" in lower_url:
        return "Glassdoor"
    if "monster.com" in lower_url:
        return "Monster"
    if "ziprecruiter.com" in lower_url:
        return "ZipRecruiter"
    if "greenhouse.io" in lower_url:
        return "Greenhouse"
    if "lever.co" in lower_url:
        return "Lever"

    return None