import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, RotateCcw, CheckCircle, Loader } from 'lucide-react';
import {
    generateInterviewContext,
    startInterview,
    continueInterview,
    generateInterviewSummary
} from '../utils/interviewPrep';

export default function MockInterview({ analysis, apiKey, interviewContext, onClose }) {
    const [interviewState, setInterviewState] = useState('starting'); // starting|active|complete
    const [messages, setMessages] = useState([]);
    const [currentAnswer, setCurrentAnswer] = useState('');
    const [loading, setLoading] = useState(false);
    const [questionNumber, setQuestionNumber] = useState(0);
    const [summary, setSummary] = useState(null);
    const [error, setError] = useState(null);

    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    // Auto-scroll to bottom when new messages arrive
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Start interview on component mount
    useEffect(() => {
        initializeInterview();
    }, []);

    const initializeInterview = async () => {
        setLoading(true);
        setError(null);

        try {
            // Use pre-loaded context
            const response = await startInterview(interviewContext, apiKey);

            setMessages([{
                role: 'ai',
                content: response.message,
                questionType: response.questionType,
                focusArea: response.focusArea,
                timestamp: new Date()
            }]);

            setInterviewState('active');
            setQuestionNumber(1);
        } catch (err) {
            console.error('Interview start error:', err);
            setError('Failed to start interview. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmitAnswer = async () => {
        if (!currentAnswer.trim() || loading) return;

        // Add user's answer to messages
        const userMessage = {
            role: 'user',
            content: currentAnswer,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setCurrentAnswer('');
        setLoading(true);
        setError(null);

        try {
            const response = await continueInterview(
                interviewContext,
                [...messages, userMessage],
                currentAnswer,
                questionNumber,
                apiKey
            );

            // Add AI's feedback and next question
            const aiMessage = {
                role: 'ai',
                content: response.feedback ?
                    `${response.feedback}\n\n${response.message}` :
                    response.message,
                questionType: response.questionType,
                focusArea: response.focusArea,
                timestamp: new Date()
            };

            setMessages(prev => [...prev, aiMessage]);
            setQuestionNumber(prev => prev + 1);

            // Check if interview is complete
            if (response.done || questionNumber >= 5) {
                await finishInterview([...messages, userMessage, aiMessage]);
            }
        } catch (err) {
            console.error('Interview error:', err);
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const finishInterview = async (fullConversation) => {
        setLoading(true);

        try {
            const interviewSummary = await generateInterviewSummary(
                interviewContext,
                fullConversation,
                apiKey
            );

            setSummary(interviewSummary);
            setInterviewState('complete');
        } catch (err) {
            console.error('Summary generation error:', err);
            setError('Failed to generate summary. But great job on the interview!');
        } finally {
            setLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmitAnswer();
        }
    };

    const restartInterview = () => {
        setMessages([]);
        setQuestionNumber(0);
        setSummary(null);
        setError(null);
        setInterviewState('starting');
        initializeInterview();
    };

    if (interviewState === 'complete' && summary) {
        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-6 z-50">
                <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                    <div className="p-6 border-b border-gray-200">
                        <h2 className="text-2xl font-bold text-gray-900">Interview Complete! 🎉</h2>
                        <p className="text-gray-600 mt-1">Here's your performance summary</p>
                    </div>

                    <div className="p-6 space-y-6">
                        {/* Overall Score */}
                        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-gray-900">Overall Performance</h3>
                                <div className="text-4xl font-bold text-indigo-600">{summary.overallScore}%</div>
                            </div>
                            <p className="text-gray-700">{summary.summary}</p>
                        </div>

                        {/* Score Breakdown */}
                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="bg-blue-50 rounded-lg p-4">
                                <div className="text-sm text-blue-700 font-medium mb-1">Communication</div>
                                <div className="text-2xl font-bold text-blue-900">{summary.communicationScore}%</div>
                            </div>
                            <div className="bg-green-50 rounded-lg p-4">
                                <div className="text-sm text-green-700 font-medium mb-1">Technical Depth</div>
                                <div className="text-2xl font-bold text-green-900">{summary.technicalScore}%</div>
                            </div>
                        </div>

                        {/* Strengths */}
                        {summary.strengths && summary.strengths.length > 0 && (
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-3">💪 Your Strengths</h3>
                                <ul className="space-y-2">
                                    {summary.strengths.map((strength, idx) => (
                                        <li key={idx} className="flex items-start gap-2">
                                            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                                            <span className="text-gray-700">{strength}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Standout Moments */}
                        {summary.standoutMoments && summary.standoutMoments.length > 0 && (
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-3">⭐ Standout Moments</h3>
                                <div className="space-y-2">
                                    {summary.standoutMoments.map((moment, idx) => (
                                        <div key={idx} className="bg-yellow-50 border-l-4 border-yellow-400 p-3 rounded">
                                            <p className="text-gray-700">{moment}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Areas for Improvement */}
                        {summary.areasForImprovement && summary.areasForImprovement.length > 0 && (
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-3">📈 Areas for Improvement</h3>
                                <ul className="space-y-2">
                                    {summary.areasForImprovement.map((area, idx) => (
                                        <li key={idx} className="flex items-start gap-2">
                                            <span className="text-orange-500 mt-0.5">•</span>
                                            <span className="text-gray-700">{area}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Recommendations */}
                        {summary.recommendations && summary.recommendations.length > 0 && (
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-3">🎯 Next Steps</h3>
                                <div className="space-y-2">
                                    {summary.recommendations.map((rec, idx) => (
                                        <div key={idx} className="bg-indigo-50 border-l-4 border-indigo-400 p-3 rounded">
                                            <p className="text-gray-700">{rec}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Action Buttons */}
                    <div className="p-6 border-t border-gray-200 flex gap-3">
                        <button
                            onClick={restartInterview}
                            className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
                        >
                            <RotateCcw className="w-5 h-5" />
                            Practice Again
                        </button>
                        <button
                            onClick={onClose}
                            className="flex-1 px-6 py-3 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700 transition-colors"
                        >
                            Back to Analysis
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-6 z-50">
            <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full h-[80vh] flex flex-col">
                {/* Header */}
                <div className="p-6 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                                <MessageSquare className="w-6 h-6 text-indigo-600" />
                                Mock Interview
                            </h2>
                            <p className="text-sm text-gray-600 mt-1">
                                Question {questionNumber} of 5-7 • Answer naturally and honestly
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600 transition-colors"
                        >
                            ✕
                        </button>
                    </div>
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {messages.map((msg, idx) => (
                        <div
                            key={idx}
                            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div
                                className={`max-w-[80%] rounded-lg p-4 ${msg.role === 'user'
                                        ? 'bg-indigo-600 text-white'
                                        : 'bg-gray-100 text-gray-900'
                                    }`}
                            >
                                {msg.role === 'ai' && msg.focusArea && (
                                    <div className="text-xs text-gray-500 mb-2">
                                        {msg.questionType} • {msg.focusArea}
                                    </div>
                                )}
                                <p className="whitespace-pre-wrap">{msg.content}</p>
                            </div>
                        </div>
                    ))}

                    {loading && (
                        <div className="flex justify-start">
                            <div className="bg-gray-100 rounded-lg p-4 flex items-center gap-2">
                                <Loader className="w-4 h-4 animate-spin text-gray-600" />
                                <span className="text-gray-600">Interviewer is thinking...</span>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-center">
                            {error}
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                {interviewState === 'active' && (
                    <div className="p-6 border-t border-gray-200">
                        <div className="flex gap-3">
                            <textarea
                                ref={inputRef}
                                value={currentAnswer}
                                onChange={(e) => setCurrentAnswer(e.target.value)}
                                onKeyPress={handleKeyPress}
                                placeholder="Type your answer here... (Press Enter to send, Shift+Enter for new line)"
                                disabled={loading}
                                className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none disabled:bg-gray-100"
                                rows="3"
                            />
                            <button
                                onClick={handleSubmitAnswer}
                                disabled={loading || !currentAnswer.trim()}
                                className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                            >
                                <Send className="w-5 h-5" />
                                Send
                            </button>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                            Tip: Be specific, provide examples, and explain your thinking process
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}