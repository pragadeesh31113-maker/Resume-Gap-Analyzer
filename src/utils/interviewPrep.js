// interviewPrep.js - AI Mock Interview Logic

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

/**
 * Generate interview context from gap analysis
 * This creates a focused brief for the AI interviewer
 * 
 * @param {Object} analysis - The gap analysis results
 * @returns {string} - Structured context for interview
 */
export function generateInterviewContext(analysis) {
    const context = {
        role: extractRoleFromAnalysis(analysis),
        criticalGaps: analysis.missingSkills
            ?.filter(s => s.importance === 'critical' || s.importance === 'high')
            .map(s => s.skill)
            .slice(0, 5) || [],
        experienceGaps: analysis.experienceGaps
            ?.map(g => g.gap)
            .slice(0, 3) || [],
        strengths: analysis.strengths
            ?.map(s => s.strength)
            .slice(0, 3) || [],
        matchScore: analysis.overallMatch || 0
    };

    return `
INTERVIEW CONTEXT:
- Target Role: ${context.role}
- Match Score: ${context.matchScore}%
- Critical Missing Skills: ${context.criticalGaps.join(', ') || 'None identified'}
- Experience Gaps: ${context.experienceGaps.join(', ') || 'None identified'}
- Candidate Strengths: ${context.strengths.join(', ') || 'Various'}

INTERVIEW STRATEGY:
${context.matchScore >= 70
            ? 'Focus on validating strengths and exploring depth of experience.'
            : 'Focus on addressing gaps while highlighting transferable skills.'}
`;
}

/**
 * Extract likely role from analysis context
 * Simple heuristic - could be improved with more analysis
 */
function extractRoleFromAnalysis(analysis) {
    // Try to infer from matched skills or just use generic
    const skills = analysis.matchedSkills?.map(s => s.skill).join(' ') || '';

    if (skills.toLowerCase().includes('react') || skills.toLowerCase().includes('frontend')) {
        return 'Frontend Developer';
    } else if (skills.toLowerCase().includes('python') || skills.toLowerCase().includes('data')) {
        return 'Data Analyst/Scientist';
    } else if (skills.toLowerCase().includes('full stack') || skills.toLowerCase().includes('node')) {
        return 'Full Stack Developer';
    } else {
        return 'Software Developer';
    }
}

/**
 * Generate initial interview question
 * 
 * @param {string} context - Interview context from generateInterviewContext
 * @returns {Promise<Object>} - First question and interviewer persona
 */
export async function startInterview(context) {
    try {
        const response = await fetch(`${API_BASE_URL}/start-interview/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: new URLSearchParams({
                context: context,
            }),
        });

        if (!response.ok) {
            throw new Error('Failed to start interview');
        }

        return await response.json();
    } catch (error) {
        console.error('Start interview error:', error);
        // Return fallback question
        return {
            message: "Hello! Thanks for taking the time today. Tell me about your background and what interests you about this role.",
            questionType: 'behavioral',
            focusArea: 'background'
        };
    }
}

/**
 * Continue interview conversation
 * 
 * @param {string} context - Interview context
 * @param {Array} conversationHistory - Previous messages
 * @param {string} userAnswer - User's latest answer
 * @param {number} questionNumber - Current question number
 * @returns {Promise<Object>} - AI response with feedback and next question
 */
export async function continueInterview(context, conversationHistory, userAnswer, questionNumber) {
    try {
        const response = await fetch(`${API_BASE_URL}/continue-interview/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                context: context,
                conversation_history: conversationHistory,
                user_answer: userAnswer,
                question_number: questionNumber,
            }),
        });

        if (!response.ok) {
            throw new Error('Failed to continue interview');
        }

        return await response.json();
    } catch (error) {
        console.error('Continue interview error:', error);
        // Return fallback question
        return {
            feedback: 'Thank you for sharing that.',
            message: "Can you tell me about a challenging project you've worked on?",
            questionType: 'behavioral',
            focusArea: 'problem solving',
            done: false
        };
    }
}

/**
 * Generate final interview summary
 * 
 * @param {string} context - Interview context
 * @param {Array} conversationHistory - Complete conversation
 * @returns {Promise<Object>} - Final summary with scores and recommendations
 */
export async function generateInterviewSummary(context, conversationHistory) {
    try {
        const response = await fetch(`${API_BASE_URL}/interview-summary/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                context: context,
                conversation_history: conversationHistory,
            }),
        });

        if (!response.ok) {
            throw new Error('Failed to generate interview summary');
        }

        return await response.json();
    } catch (error) {
        console.error('Interview summary error:', error);
        // Return fallback summary
        return {
            overallScore: 70,
            communicationScore: 75,
            technicalScore: 65,
            strengths: ['Good communication', 'Relevant experience'],
            areasForImprovement: ['Provide more specific examples', 'Quantify achievements'],
            standoutMoments: ['Demonstrated problem-solving ability'],
            recommendations: ['Practice behavioral questions', 'Prepare specific metrics'],
            summary: 'Overall solid interview performance with room for improvement in technical depth.'
        };
    }
}

