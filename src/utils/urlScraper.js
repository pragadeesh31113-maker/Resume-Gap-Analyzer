// urlScraper.js - Extract job descriptions from URLs using AI

/**
 * Extract job description from a URL using Gemini AI
 * 
 * Strategy: Instead of traditional web scraping (blocked by CORS),
 * we ask the AI to visit the URL and extract the key information.
 * This works because Gemini can access web content directly.
 * 
 * @param {string} url - Job posting URL (LinkedIn, Indeed, etc.)
 * @param {string} apiKey - Gemini API key
 * @returns {Promise<string>} - Extracted job description
 */
export async function extractJobFromUrl(url, apiKey) {
    // Validate URL format
    if (!isValidUrl(url)) {
        throw new Error('Please enter a valid URL (must start with http:// or https://)');
    }

    // Create prompt for AI to extract job details
    const prompt = `You are a job description extractor. Visit this URL and extract the job posting details:

URL: ${url}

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

Format this as a clear, well-structured job description that can be used for resume gap analysis. Include all relevant details but remove boilerplate text like "Apply now" or company promotional content.`;

    try {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [
                                {
                                    text: prompt
                                }
                            ]
                        }
                    ],
                    generationConfig: {
                        temperature: 0.3,  // Lower temperature for factual extraction
                        maxOutputTokens: 4096,
                    }
                })
            }
        );

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error?.message || 'Failed to fetch job description');
        }

        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';

        if (!text || text.trim().length === 0) {
            throw new Error('Could not extract job description from URL. Please try copying the text manually.');
        }

        return text.trim();

    } catch (error) {
        console.error('URL extraction error:', error);

        // Provide helpful error messages based on error type
        if (error.message.includes('429') || error.message.includes('Quota exceeded')) {
            throw new Error('Rate limit reached (429). Please wait a minute or rotate your API key.');
        } else if (error.message.includes('API key')) {
            throw new Error('API key issue. Please check your .env file.');
        } else if (error.message.includes('fetch')) {
            throw new Error('Network error. Please check your internet connection.');
        } else {
            throw new Error(error.message || 'Failed to extract job description from URL');
        }
    }
}

/**
 * Validate URL format
 * @param {string} url - URL to validate
 * @returns {boolean} - True if valid
 */
function isValidUrl(url) {
    try {
        const urlObj = new URL(url);
        return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
    } catch {
        return false;
    }
}

/**
 * Detect if URL is from a known job site
 * Used for UI hints and validation
 * @param {string} url - URL to check
 * @returns {string|null} - Site name or null
 */
export function detectJobSite(url) {
    const lowerUrl = url.toLowerCase();

    if (lowerUrl.includes('linkedin.com/jobs')) return 'LinkedIn';
    if (lowerUrl.includes('indeed.com')) return 'Indeed';
    if (lowerUrl.includes('glassdoor.com')) return 'Glassdoor';
    if (lowerUrl.includes('monster.com')) return 'Monster';
    if (lowerUrl.includes('ziprecruiter.com')) return 'ZipRecruiter';
    if (lowerUrl.includes('greenhouse.io')) return 'Greenhouse';
    if (lowerUrl.includes('lever.co')) return 'Lever';

    return null;
}