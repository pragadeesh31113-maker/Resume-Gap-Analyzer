import React from 'react';

export default function MatchScore({ score, summary }) {
  const getMatchColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getMatchLabel = (score) => {
    if (score >= 80) return 'Excellent Match';
    if (score >= 60) return 'Good Match';
    if (score >= 40) return 'Fair Match';
    return 'Needs Improvement';
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-8">
      <div className="text-center">
        <div className={`text-6xl font-bold mb-2 ${getMatchColor(score)}`}>
          {score}%
        </div>
        <div className="text-xl font-semibold text-gray-700 mb-2">
          {getMatchLabel(score)}
        </div>
        <div className="text-gray-600 mb-4">Overall Match Score</div>
        <p className="text-gray-700 max-w-3xl mx-auto">{summary}</p>
      </div>
    </div>
  );
}