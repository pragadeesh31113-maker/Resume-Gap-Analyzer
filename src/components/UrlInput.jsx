import React, { useState } from 'react';
import { Link as LinkIcon, AlertCircle, CheckCircle, Loader } from 'lucide-react';
import { extractJobFromUrl, detectJobSite } from '../utils/urlScraper';

/**
 * UrlInput Component
 * Allows users to paste a job posting URL and auto-extract the description
 * 
 * @param {Function} onTextExtracted - Callback with extracted job description
 * @param {string} apiKey - Gemini API key for extraction
 */
export default function UrlInput({ onTextExtracted, apiKey }) {
    const [url, setUrl] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);

    const handleExtract = async () => {
        if (!url.trim()) {
            setError('Please enter a URL');
            return;
        }

        setError(null);
        setSuccess(false);
        setLoading(true);

        try {
            const jobDescription = await extractJobFromUrl(url, apiKey);
            onTextExtracted(jobDescription);
            setSuccess(true);

            // Clear success message after 3 seconds
            setTimeout(() => setSuccess(false), 3000);
        } catch (err) {
            console.error('URL extraction error:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !loading) {
            handleExtract();
        }
    };

    const jobSite = url ? detectJobSite(url) : null;

    return (
        <div className="w-full">
            {/* URL Input Field */}
            <div className="flex gap-2">
                <div className="flex-1 relative">
                    <LinkIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="url"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="Paste job URL (LinkedIn, Indeed, etc.)"
                        disabled={loading}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100"
                    />

                    {/* Job Site Badge */}
                    {jobSite && (
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                            <span className="px-2 py-1 bg-indigo-100 text-indigo-700 text-xs font-medium rounded">
                                {jobSite}
                            </span>
                        </div>
                    )}
                </div>

                {/* Extract Button */}
                <button
                    onClick={handleExtract}
                    disabled={loading || !url.trim()}
                    className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                >
                    {loading ? (
                        <>
                            <Loader className="w-4 h-4 animate-spin" />
                            Extracting...
                        </>
                    ) : (
                        'Extract'
                    )}
                </button>
            </div>

            {/* Success Message */}
            {success && (
                <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                    <p className="text-sm text-green-700">Job description extracted successfully!</p>
                </div>
            )}

            {/* Error Message */}
            {error && (
                <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                        <p className="text-sm text-red-700">{error}</p>
                        {error.includes('manually') && (
                            <p className="text-xs text-red-600 mt-1">
                                Tip: Copy the job description text from the page and paste it in the text area below.
                            </p>
                        )}
                    </div>
                </div>
            )}

            {/* Help Text */}
            <p className="mt-2 text-xs text-gray-500">
                Supports: LinkedIn, Indeed, Glassdoor, and other job sites
            </p>
        </div>
    );
}