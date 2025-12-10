// bulletRewriter.js - AI-powered resume bullet point enhancement

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

/**
 * Extract key requirements from job description for context
 */
export function extractJobKeywords(jobDescription) {
    // Simple keyword extraction - looks for common patterns
    const keywords = [];

    // Technical skills patterns
    const techMatch = jobDescription.match(/\b(React|Node|Python|Java|SQL|Docker|AWS|Azure|TypeScript|JavaScript|Angular|Vue|Django|Flask|MongoDB|PostgreSQL|Git|CI\/CD|Kubernetes|REST|GraphQL|API)\b/gi);
    if (techMatch) keywords.push(...new Set(techMatch.map(k => k.toLowerCase())));

    // Action keywords
    const actionMatch = jobDescription.match(/\b(lead|manage|develop|design|implement|build|create|optimize|improve|scale|deploy|maintain|collaborate|mentor|drive|analyze)\b/gi);
    if (actionMatch) keywords.push(...new Set(actionMatch.map(k => k.toLowerCase())));

    // Metrics keywords
    const hasMetrics = /\b(\d+%|\d+x|revenue|performance|efficiency|engagement|users|growth|reduction|increase)\b/i.test(jobDescription);
    if (hasMetrics) keywords.push('metrics', 'quantifiable results');

    return [...new Set(keywords)];
}

/**
 * Rewrite a single bullet point using AI (via backend)
 */
export async function rewriteBulletPoint(originalBullet, jobDescription) {
    try {
        const response = await fetch(`${API_BASE_URL}/rewrite-bullet/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: new URLSearchParams({
                original_bullet: originalBullet,
                job_description: jobDescription,
            }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            if (response.status === 429) {
                throw new Error('API quota exhausted. Please contact administrator to rotate API keys.');
            }
            throw new Error(errorData.detail || `API request failed with status ${response.status}`);
        }

        const data = await response.json();
        return data;

    } catch (error) {
        console.error('Bullet rewrite error:', error);
        const keywords = extractJobKeywords(jobDescription);
        // Return enhanced version with basic improvements
        return {
            rewritten: enhanceBasicBullet(originalBullet, keywords),
            improvements: ['Improved action verb', 'Clarified responsibility'],
            keywords_added: keywords.slice(0, 2),
            suggestions: [],
            honesty_note: 'Basic enhancement applied - review for accuracy',
            error: error.message
        };
    }
}

/**
 * Basic bullet enhancement fallback
 */
function enhanceBasicBullet(bullet, keywords) {
    let enhanced = bullet.trim();

    // Ensure it starts with capital letter
    enhanced = enhanced.charAt(0).toUpperCase() + enhanced.slice(1);

    // Remove "I" statements
    enhanced = enhanced.replace(/^I\s+/i, '');

    // Add period if missing
    if (!enhanced.endsWith('.')) {
        enhanced += '.';
    }

    // Try to add a keyword if none present
    const hasKeyword = keywords.some(kw =>
        enhanced.toLowerCase().includes(kw.toLowerCase())
    );

    if (!hasKeyword && keywords.length > 0) {
        enhanced = enhanced.replace('.', ` using ${keywords[0]}.`);
    }

    return enhanced;
}

/**
 * Parse resume text into bullet points
 */
export function parseResumeBullets(resumeText) {
    const bullets = [];
    const lines = resumeText.split('\n');

    lines.forEach((line, index) => {
        const trimmed = line.trim();

        // Detect bullet points (starts with -, •, *, or is indented)
        if (
            trimmed.startsWith('-') ||
            trimmed.startsWith('•') ||
            trimmed.startsWith('*') ||
            (trimmed.length > 20 && trimmed.length < 200 && /^[A-Z]/.test(trimmed))
        ) {
            const cleanedBullet = trimmed
                .replace(/^[-•*]\s*/, '')
                .trim();

            if (cleanedBullet.length > 15) { // Minimum meaningful length
                bullets.push({
                    id: `bullet-${index}`,
                    original: cleanedBullet,
                    lineNumber: index
                });
            }
        }
    });

    return bullets;
}


// // bulletRewriter.js - AI-powered resume bullet point enhancement

// /**
//  * Extract key requirements from job description for context
//  */
// export function extractJobKeywords(jobDescription) {
//     // Simple keyword extraction - looks for common patterns
//     const keywords = [];

//     // Technical skills patterns
//     const techMatch = jobDescription.match(/\b(React|Node|Python|Java|SQL|Docker|AWS|Azure|TypeScript|JavaScript|Angular|Vue|Django|Flask|MongoDB|PostgreSQL|Git|CI\/CD|Kubernetes|REST|GraphQL|API)\b/gi);
//     if (techMatch) keywords.push(...new Set(techMatch.map(k => k.toLowerCase())));

//     // Action keywords
//     const actionMatch = jobDescription.match(/\b(lead|manage|develop|design|implement|build|create|optimize|improve|scale|deploy|maintain|collaborate|mentor|drive|analyze)\b/gi);
//     if (actionMatch) keywords.push(...new Set(actionMatch.map(k => k.toLowerCase())));

//     // Metrics keywords
//     const hasMetrics = /\b(\d+%|\d+x|revenue|performance|efficiency|engagement|users|growth|reduction|increase)\b/i.test(jobDescription);
//     if (hasMetrics) keywords.push('metrics', 'quantifiable results');

//     return [...new Set(keywords)];
// }

// /**
//  * Rewrite a single bullet point using AI
//  */
// export async function rewriteBulletPoint(originalBullet, jobDescription, apiKey) {
//     const keywords = extractJobKeywords(jobDescription);

//     const prompt = `You are a professional resume writer. Transform this bullet point into an achievement-focused statement.

// ORIGINAL BULLET:
// "${originalBullet}"

// JOB REQUIREMENTS CONTEXT:
// ${jobDescription.substring(0, 500)}

// KEY SKILLS TO EMPHASIZE: ${keywords.slice(0, 8).join(', ')}

// TRANSFORMATION RULES:
// 1. Start with strong action verb (Led, Developed, Implemented, etc.)
// 2. Add specific technologies/tools mentioned in job description
// 3. Include quantifiable metrics if possible (%, numbers, scale)
// 4. Keep it concise (1-2 lines max, under 150 characters)
// 5. Make it achievement-focused, not task-focused
// 6. Use keywords from the job description naturally

// RESPOND IN JSON (no markdown):
// {
//   "rewritten": "improved bullet point here",
//   "improvements": ["what changed 1", "what changed 2"],
//   "keywords_added": ["keyword1", "keyword2"]
// }

// Example transformation:
// Original: "Worked on team projects"
// Rewritten: "Led cross-functional team of 5 engineers to deliver React-based analytics dashboard, improving user engagement by 40%"
// Improvements: ["Added action verb 'Led'", "Specified team size", "Added technology (React)", "Included metric (40%)"]
// Keywords: ["led", "react", "analytics", "metrics"]`;

//     try {
//         const response = await fetch(
//             `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
//             {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json' },
//                 body: JSON.stringify({
//                     contents: [{
//                         role: 'user',
//                         parts: [{ text: prompt }]
//                     }],
//                     generationConfig: {
//                         temperature: 0.8,
//                         maxOutputTokens: 500,
//                     },
//                     safetySettings: [
//                         { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
//                         { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
//                         { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
//                         { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" }
//                     ]
//                 })
//             }
//         );

//         if (!response.ok) {
//             const errorData = await response.json().catch(() => ({}));
//             if (response.status === 429) {
//                 throw new Error('API quota exhausted. Please rotate your API key in the .env file and refresh the page.');
//             }
//             throw new Error(errorData.error?.message || `API request failed (${response.status})`);
//         }

//         const data = await response.json();
//         const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';

//         if (!text.trim()) {
//             console.warn('Empty response from Gemini API. Response data:', JSON.stringify(data, null, 2));
//             throw new Error('Empty response from AI. Your API key may have reached its quota. Try rotating to a different key.');
//         }

//         return parseRewriteResponse(text, originalBullet);

//     } catch (error) {
//         console.error('Bullet rewrite error:', error);
//         // Return enhanced version with basic improvements
//         return {
//             rewritten: enhanceBasicBullet(originalBullet, keywords),
//             improvements: ['Added action verb', 'Improved structure'],
//             keywords_added: keywords.slice(0, 2),
//             error: error.message
//         };
//     }
// }

// /**
//  * Parse AI response for bullet rewrite
//  */
// function parseRewriteResponse(text, fallback) {
//     let cleaned = text.trim();

//     // Remove markdown
//     cleaned = cleaned.replace(/```json\n?/g, '').replace(/```\n?/g, '');

//     // Extract JSON
//     const jsonStart = cleaned.indexOf('{');
//     const jsonEnd = cleaned.lastIndexOf('}') + 1;

//     if (jsonStart !== -1 && jsonEnd > jsonStart) {
//         cleaned = cleaned.substring(jsonStart, jsonEnd);
//     }

//     try {
//         const parsed = JSON.parse(cleaned);
//         return {
//             rewritten: parsed.rewritten || fallback,
//             improvements: parsed.improvements || [],
//             keywords_added: parsed.keywords_added || []
//         };
//     } catch {
//         // Try to extract just the rewritten text
//         const rewrittenMatch = cleaned.match(/"rewritten"\s*:\s*"([^"]+)"/);
//         return {
//             rewritten: rewrittenMatch?.[1] || fallback,
//             improvements: ['Enhanced with AI'],
//             keywords_added: []
//         };
//     }
// }

// /**
//  * Basic bullet enhancement fallback
//  */
// function enhanceBasicBullet(bullet, keywords) {
//     let enhanced = bullet.trim();

//     // Ensure it starts with capital letter
//     enhanced = enhanced.charAt(0).toUpperCase() + enhanced.slice(1);

//     // Remove "I" statements
//     enhanced = enhanced.replace(/^I\s+/i, '');

//     // Add period if missing
//     if (!enhanced.endsWith('.')) {
//         enhanced += '.';
//     }

//     // Try to add a keyword if none present
//     const hasKeyword = keywords.some(kw =>
//         enhanced.toLowerCase().includes(kw.toLowerCase())
//     );

//     if (!hasKeyword && keywords.length > 0) {
//         enhanced = enhanced.replace('.', ` using ${keywords[0]}.`);
//     }

//     return enhanced;
// }

// /**
//  * Parse resume text into bullet points
//  */
// export function parseResumeBullets(resumeText) {
//     const bullets = [];
//     const lines = resumeText.split('\n');

//     lines.forEach((line, index) => {
//         const trimmed = line.trim();

//         // Detect bullet points (starts with -, •, *, or is indented)
//         if (
//             trimmed.startsWith('-') ||
//             trimmed.startsWith('•') ||
//             trimmed.startsWith('*') ||
//             (trimmed.length > 20 && trimmed.length < 200 && /^[A-Z]/.test(trimmed))
//         ) {
//             const cleanedBullet = trimmed
//                 .replace(/^[-•*]\s*/, '')
//                 .trim();

//             if (cleanedBullet.length > 15) { // Minimum meaningful length
//                 bullets.push({
//                     id: `bullet-${index}`,
//                     original: cleanedBullet,
//                     lineNumber: index
//                 });
//             }
//         }
//     });

//     return bullets;
// }