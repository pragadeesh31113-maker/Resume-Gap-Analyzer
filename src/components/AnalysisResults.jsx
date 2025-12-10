import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, AlertCircle, Award, Lightbulb, TrendingUp, MessageSquare, Sparkles } from 'lucide-react';
import MatchScore from './MatchScore';
import MockInterview from './MockInterview';
import ResumeRewriter from './ResumeRewriter';
import { generateInterviewContext } from '../utils/interviewPrep';

export default function AnalysisResults({ analysis, apiKey, resume, jobDescription }) {
  const [showInterview, setShowInterview] = useState(false);
  const [showRewriter, setShowRewriter] = useState(false);
  const [interviewContext, setInterviewContext] = useState(null);

  // Pre-generate interview context when analysis loads
  useEffect(() => {
    if (analysis) {
      const context = generateInterviewContext(analysis);
      setInterviewContext(context);
    }
  }, [analysis]);
  const getImportanceBadge = (importance) => {
    const colors = {
      critical: 'bg-red-100 text-red-800',
      high: 'bg-orange-100 text-orange-800',
      moderate: 'bg-yellow-100 text-yellow-800',
      low: 'bg-blue-100 text-blue-800'
    };
    return colors[importance] || colors.moderate;
  };

  const getPriorityIcon = (priority) => {
    if (priority === 'immediate') return <AlertCircle className="w-4 h-4 text-red-500" />;
    if (priority === 'short-term') return <TrendingUp className="w-4 h-4 text-yellow-500" />;
    return <Lightbulb className="w-4 h-4 text-blue-500" />;
  };

  return (
    <div className="space-y-6">
      <MatchScore score={analysis.overallMatch} summary={analysis.summary} />

      {/* Matched Skills */}
      {analysis.matchedSkills && analysis.matchedSkills.length > 0 && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle className="w-6 h-6 text-green-600" />
            <h2 className="text-2xl font-bold text-gray-900">Matched Skills</h2>
          </div>
          <div className="space-y-4">
            {analysis.matchedSkills.map((item, idx) => (
              <div key={idx} className="border-l-4 border-green-500 pl-4 py-2">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-gray-900">{item.skill}</span>
                  <span className={`text-xs px-2 py-1 rounded ${item.strength === 'strong' ? 'bg-green-100 text-green-800' :
                    item.strength === 'moderate' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                    {item.strength}
                  </span>
                </div>
                <p className="text-sm text-gray-600 italic">"{item.evidence}"</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Missing Skills */}
      {analysis.missingSkills && analysis.missingSkills.length > 0 && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <XCircle className="w-6 h-6 text-red-600" />
            <h2 className="text-2xl font-bold text-gray-900">Missing Skills</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {analysis.missingSkills.map((item, idx) => (
              <div key={idx} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-2">
                  <span className="font-semibold text-gray-900">{item.skill}</span>
                  <span className={`text-xs px-2 py-1 rounded ${getImportanceBadge(item.importance)}`}>
                    {item.importance}
                  </span>
                </div>
                <span className="text-xs text-gray-500 uppercase">{item.category}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Experience Gaps */}
      {analysis.experienceGaps && analysis.experienceGaps.length > 0 && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertCircle className="w-6 h-6 text-orange-600" />
            <h2 className="text-2xl font-bold text-gray-900">Experience Gaps</h2>
          </div>
          <div className="space-y-4">
            {analysis.experienceGaps.map((item, idx) => (
              <div key={idx} className="bg-orange-50 rounded-lg p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-gray-900">{item.gap}</h3>
                  <span className={`text-xs px-2 py-1 rounded ${getImportanceBadge(item.impact)}`}>
                    {item.impact}
                  </span>
                </div>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">Required:</span>
                    <p className="text-gray-600">{item.required}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Your Experience:</span>
                    <p className="text-gray-600">{item.candidate}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Strengths */}
      {analysis.strengths && analysis.strengths.length > 0 && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <Award className="w-6 h-6 text-purple-600" />
            <h2 className="text-2xl font-bold text-gray-900">Your Strengths</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {analysis.strengths.map((item, idx) => (
              <div key={idx} className="bg-purple-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-1">{item.strength}</h3>
                <p className="text-sm text-gray-600">{item.relevance}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {analysis.recommendations && analysis.recommendations.length > 0 && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <Lightbulb className="w-6 h-6 text-yellow-600" />
            <h2 className="text-2xl font-bold text-gray-900">Action Plan</h2>
          </div>
          <div className="space-y-4">
            {analysis.recommendations.map((item, idx) => (
              <div key={idx} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  {getPriorityIcon(item.priority)}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-semibold text-gray-900">{item.action}</span>
                      <span className="text-xs px-2 py-1 bg-indigo-100 text-indigo-800 rounded">
                        {item.priority}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{item.reasoning}</p>
                    {item.resources && item.resources.length > 0 && (
                      <div className="mt-2">
                        <span className="text-xs font-medium text-gray-700">Resources:</span>
                        <ul className="text-xs text-gray-600 list-disc list-inside">
                          {item.resources.map((resource, ridx) => (
                            <li key={ridx}>{resource}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Interview Tips */}
      {analysis.interviewTips && analysis.interviewTips.length > 0 && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-6 h-6 text-blue-600" />
            <h2 className="text-2xl font-bold text-gray-900">Interview Preparation Tips</h2>
          </div>
          <ul className="space-y-2">
            {analysis.interviewTips.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-blue-600 mt-1">•</span>
                <span className="text-gray-700">{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Resume Enhancement Section */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-8 border-2 border-green-200 shadow-lg">
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-block p-4 bg-white bg-opacity-60 rounded-full mb-4">
            <Sparkles className="w-12 h-12 text-green-600" />
          </div>
          <h3 className="text-3xl font-bold text-gray-900 mb-3">Enhance Your Resume</h3>
          <p className="text-lg text-green-800 mb-6">
            Transform your bullet points with AI. Add job keywords, metrics, and impact statements
            to make your resume stand out.
          </p>
          <div className="flex items-center justify-center gap-4 mb-6 text-sm">
            <div className="flex items-center gap-2 text-green-700">
              <CheckCircle className="w-5 h-5" />
              <span>Job Keywords</span>
            </div>
            <div className="flex items-center gap-2 text-green-700">
              <CheckCircle className="w-5 h-5" />
              <span>Impact Metrics</span>
            </div>
            <div className="flex items-center gap-2 text-green-700">
              <CheckCircle className="w-5 h-5" />
              <span>Before/After</span>
            </div>
          </div>
          <button
            onClick={() => setShowRewriter(true)}
            className="px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg font-bold text-lg hover:from-green-700 hover:to-emerald-700 transition-all shadow-xl hover:shadow-2xl hover:scale-105"
          >
            ✨ Enhance My Resume
          </button>
        </div>
      </div>

      {/* Practice Interview Section - AT THE END */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg p-8 text-white shadow-2xl">
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-block p-4 bg-white bg-opacity-20 rounded-full mb-4">
            <MessageSquare className="w-12 h-12" />
          </div>
          <h3 className="text-3xl font-bold mb-3">Ready to Practice Your Interview?</h3>
          <p className="text-lg text-purple-100 mb-6">
            Put your skills to the test with an AI-powered mock interview.
            Get real-time feedback and improve your answers based on your gap analysis.
          </p>
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-300" />
              <span className="text-sm">5-7 Questions</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-300" />
              <span className="text-sm">Real-time Feedback</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-300" />
              <span className="text-sm">Detailed Summary</span>
            </div>
          </div>
          <button
            onClick={() => setShowInterview(true)}
            disabled={!interviewContext}
            className="px-8 py-4 bg-white text-indigo-600 rounded-lg font-bold text-lg hover:bg-opacity-90 transition-all shadow-xl hover:shadow-2xl hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {interviewContext ? '🎯 Start Mock Interview' : '⏳ Loading Interview...'}
          </button>
          {!interviewContext && (
            <p className="text-sm text-purple-200 mt-2">Preparing your personalized interview...</p>
          )}
        </div>
      </div>

      {/* Resume Rewriter Modal */}
      {showRewriter && (
        <ResumeRewriter
          resume={resume}
          jobDescription={jobDescription}
          apiKey={apiKey.rewriter}
          analysis={analysis}
          onClose={() => setShowRewriter(false)}
        />
      )}

      {/* Mock Interview Modal */}
      {showInterview && interviewContext && (
        <MockInterview
          analysis={analysis}
          apiKey={apiKey.interview}
          interviewContext={interviewContext}
          onClose={() => setShowInterview(false)}
        />
      )}
    </div>
  );
}

// import React, { useState, useEffect } from 'react';
// import { CheckCircle, XCircle, AlertCircle, Award, Lightbulb, TrendingUp, MessageSquare, Sparkles } from 'lucide-react';
// import MatchScore from './MatchScore';
// import MockInterview from './MockInterview';
// import ResumeRewriter from './ResumeRewriter';
// import { generateInterviewContext } from '../utils/interviewPrep';

// export default function AnalysisResults({ analysis, apiKey, resume, jobDescription }) {
//   const [showInterview, setShowInterview] = useState(false);
//   const [showRewriter, setShowRewriter] = useState(false);
//   const [interviewContext, setInterviewContext] = useState(null);

//   // Pre-generate interview context when analysis loads
//   useEffect(() => {
//     if (analysis) {
//       const context = generateInterviewContext(analysis);
//       setInterviewContext(context);
//     }
//   }, [analysis]);
//   const getImportanceBadge = (importance) => {
//     const colors = {
//       critical: 'bg-red-100 text-red-800',
//       high: 'bg-orange-100 text-orange-800',
//       moderate: 'bg-yellow-100 text-yellow-800',
//       low: 'bg-blue-100 text-blue-800'
//     };
//     return colors[importance] || colors.moderate;
//   };

//   const getPriorityIcon = (priority) => {
//     if (priority === 'immediate') return <AlertCircle className="w-4 h-4 text-red-500" />;
//     if (priority === 'short-term') return <TrendingUp className="w-4 h-4 text-yellow-500" />;
//     return <Lightbulb className="w-4 h-4 text-blue-500" />;
//   };

//   return (
//     <div className="space-y-6">
//       <MatchScore score={analysis.overallMatch} summary={analysis.summary} />

//       {/* Matched Skills */}
//       {analysis.matchedSkills && analysis.matchedSkills.length > 0 && (
//         <div className="bg-white rounded-lg shadow-lg p-6">
//           <div className="flex items-center gap-2 mb-4">
//             <CheckCircle className="w-6 h-6 text-green-600" />
//             <h2 className="text-2xl font-bold text-gray-900">Matched Skills</h2>
//           </div>
//           <div className="space-y-4">
//             {analysis.matchedSkills.map((item, idx) => (
//               <div key={idx} className="border-l-4 border-green-500 pl-4 py-2">
//                 <div className="flex items-center gap-2 mb-1">
//                   <span className="font-semibold text-gray-900">{item.skill}</span>
//                   <span className={`text-xs px-2 py-1 rounded ${item.strength === 'strong' ? 'bg-green-100 text-green-800' :
//                     item.strength === 'moderate' ? 'bg-yellow-100 text-yellow-800' :
//                       'bg-gray-100 text-gray-800'
//                     }`}>
//                     {item.strength}
//                   </span>
//                 </div>
//                 <p className="text-sm text-gray-600 italic">"{item.evidence}"</p>
//               </div>
//             ))}
//           </div>
//         </div>
//       )}

//       {/* Missing Skills */}
//       {analysis.missingSkills && analysis.missingSkills.length > 0 && (
//         <div className="bg-white rounded-lg shadow-lg p-6">
//           <div className="flex items-center gap-2 mb-4">
//             <XCircle className="w-6 h-6 text-red-600" />
//             <h2 className="text-2xl font-bold text-gray-900">Missing Skills</h2>
//           </div>
//           <div className="grid md:grid-cols-2 gap-4">
//             {analysis.missingSkills.map((item, idx) => (
//               <div key={idx} className="border border-gray-200 rounded-lg p-4">
//                 <div className="flex items-start justify-between mb-2">
//                   <span className="font-semibold text-gray-900">{item.skill}</span>
//                   <span className={`text-xs px-2 py-1 rounded ${getImportanceBadge(item.importance)}`}>
//                     {item.importance}
//                   </span>
//                 </div>
//                 <span className="text-xs text-gray-500 uppercase">{item.category}</span>
//               </div>
//             ))}
//           </div>
//         </div>
//       )}

//       {/* Experience Gaps */}
//       {analysis.experienceGaps && analysis.experienceGaps.length > 0 && (
//         <div className="bg-white rounded-lg shadow-lg p-6">
//           <div className="flex items-center gap-2 mb-4">
//             <AlertCircle className="w-6 h-6 text-orange-600" />
//             <h2 className="text-2xl font-bold text-gray-900">Experience Gaps</h2>
//           </div>
//           <div className="space-y-4">
//             {analysis.experienceGaps.map((item, idx) => (
//               <div key={idx} className="bg-orange-50 rounded-lg p-4">
//                 <div className="flex items-start justify-between mb-2">
//                   <h3 className="font-semibold text-gray-900">{item.gap}</h3>
//                   <span className={`text-xs px-2 py-1 rounded ${getImportanceBadge(item.impact)}`}>
//                     {item.impact}
//                   </span>
//                 </div>
//                 <div className="grid md:grid-cols-2 gap-4 text-sm">
//                   <div>
//                     <span className="font-medium text-gray-700">Required:</span>
//                     <p className="text-gray-600">{item.required}</p>
//                   </div>
//                   <div>
//                     <span className="font-medium text-gray-700">Your Experience:</span>
//                     <p className="text-gray-600">{item.candidate}</p>
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
//       )}

//       {/* Strengths */}
//       {analysis.strengths && analysis.strengths.length > 0 && (
//         <div className="bg-white rounded-lg shadow-lg p-6">
//           <div className="flex items-center gap-2 mb-4">
//             <Award className="w-6 h-6 text-purple-600" />
//             <h2 className="text-2xl font-bold text-gray-900">Your Strengths</h2>
//           </div>
//           <div className="grid md:grid-cols-2 gap-4">
//             {analysis.strengths.map((item, idx) => (
//               <div key={idx} className="bg-purple-50 rounded-lg p-4">
//                 <h3 className="font-semibold text-gray-900 mb-1">{item.strength}</h3>
//                 <p className="text-sm text-gray-600">{item.relevance}</p>
//               </div>
//             ))}
//           </div>
//         </div>
//       )}

//       {/* Recommendations */}
//       {analysis.recommendations && analysis.recommendations.length > 0 && (
//         <div className="bg-white rounded-lg shadow-lg p-6">
//           <div className="flex items-center gap-2 mb-4">
//             <Lightbulb className="w-6 h-6 text-yellow-600" />
//             <h2 className="text-2xl font-bold text-gray-900">Action Plan</h2>
//           </div>
//           <div className="space-y-4">
//             {analysis.recommendations.map((item, idx) => (
//               <div key={idx} className="border border-gray-200 rounded-lg p-4">
//                 <div className="flex items-start gap-3">
//                   {getPriorityIcon(item.priority)}
//                   <div className="flex-1">
//                     <div className="flex items-center gap-2 mb-2">
//                       <span className="font-semibold text-gray-900">{item.action}</span>
//                       <span className="text-xs px-2 py-1 bg-indigo-100 text-indigo-800 rounded">
//                         {item.priority}
//                       </span>
//                     </div>
//                     <p className="text-sm text-gray-600 mb-2">{item.reasoning}</p>
//                     {item.resources && item.resources.length > 0 && (
//                       <div className="mt-2">
//                         <span className="text-xs font-medium text-gray-700">Resources:</span>
//                         <ul className="text-xs text-gray-600 list-disc list-inside">
//                           {item.resources.map((resource, ridx) => (
//                             <li key={ridx}>{resource}</li>
//                           ))}
//                         </ul>
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
//       )}

//       {/* Interview Tips */}
//       {analysis.interviewTips && analysis.interviewTips.length > 0 && (
//         <div className="bg-white rounded-lg shadow-lg p-6">
//           <div className="flex items-center gap-2 mb-4">
//             <TrendingUp className="w-6 h-6 text-blue-600" />
//             <h2 className="text-2xl font-bold text-gray-900">Interview Preparation Tips</h2>
//           </div>
//           <ul className="space-y-2">
//             {analysis.interviewTips.map((tip, idx) => (
//               <li key={idx} className="flex items-start gap-2">
//                 <span className="text-blue-600 mt-1">•</span>
//                 <span className="text-gray-700">{tip}</span>
//               </li>
//             ))}
//           </ul>
//         </div>
//       )}

//       {/* Resume Enhancement Section */}
//       <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-8 border-2 border-green-200 shadow-lg">
//         <div className="text-center max-w-2xl mx-auto">
//           <div className="inline-block p-4 bg-white bg-opacity-60 rounded-full mb-4">
//             <Sparkles className="w-12 h-12 text-green-600" />
//           </div>
//           <h3 className="text-3xl font-bold text-gray-900 mb-3">Enhance Your Resume</h3>
//           <p className="text-lg text-green-800 mb-6">
//             Transform your bullet points with AI. Add job keywords, metrics, and impact statements
//             to make your resume stand out.
//           </p>
//           <div className="flex items-center justify-center gap-4 mb-6 text-sm">
//             <div className="flex items-center gap-2 text-green-700">
//               <CheckCircle className="w-5 h-5" />
//               <span>Job Keywords</span>
//             </div>
//             <div className="flex items-center gap-2 text-green-700">
//               <CheckCircle className="w-5 h-5" />
//               <span>Impact Metrics</span>
//             </div>
//             <div className="flex items-center gap-2 text-green-700">
//               <CheckCircle className="w-5 h-5" />
//               <span>Before/After</span>
//             </div>
//           </div>
//           <button
//             onClick={() => setShowRewriter(true)}
//             className="px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg font-bold text-lg hover:from-green-700 hover:to-emerald-700 transition-all shadow-xl hover:shadow-2xl hover:scale-105"
//           >
//             ✨ Enhance My Resume
//           </button>
//         </div>
//       </div>

//       {/* Practice Interview Section - AT THE END */}
//       <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg p-8 text-white shadow-2xl">
//         <div className="text-center max-w-2xl mx-auto">
//           <div className="inline-block p-4 bg-white bg-opacity-20 rounded-full mb-4">
//             <MessageSquare className="w-12 h-12" />
//           </div>
//           <h3 className="text-3xl font-bold mb-3">Ready to Practice Your Interview?</h3>
//           <p className="text-lg text-purple-100 mb-6">
//             Put your skills to the test with an AI-powered mock interview.
//             Get real-time feedback and improve your answers based on your gap analysis.
//           </p>
//           <div className="flex items-center justify-center gap-4 mb-6">
//             <div className="flex items-center gap-2">
//               <CheckCircle className="w-5 h-5 text-green-300" />
//               <span className="text-sm">5-7 Questions</span>
//             </div>
//             <div className="flex items-center gap-2">
//               <CheckCircle className="w-5 h-5 text-green-300" />
//               <span className="text-sm">Real-time Feedback</span>
//             </div>
//             <div className="flex items-center gap-2">
//               <CheckCircle className="w-5 h-5 text-green-300" />
//               <span className="text-sm">Detailed Summary</span>
//             </div>
//           </div>
//           <button
//             onClick={() => setShowInterview(true)}
//             disabled={!interviewContext}
//             className="px-8 py-4 bg-white text-indigo-600 rounded-lg font-bold text-lg hover:bg-opacity-90 transition-all shadow-xl hover:shadow-2xl hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
//           >
//             {interviewContext ? '🎯 Start Mock Interview' : '⏳ Loading Interview...'}
//           </button>
//           {!interviewContext && (
//             <p className="text-sm text-purple-200 mt-2">Preparing your personalized interview...</p>
//           )}
//         </div>
//       </div>

//       {/* Resume Rewriter Modal */}
//       {showRewriter && (
//         <ResumeRewriter
//           resume={resume}
//           jobDescription={jobDescription}
//           apiKey={apiKey}
//           onClose={() => setShowRewriter(false)}
//         />
//       )}

//       {/* Mock Interview Modal */}
//       {showInterview && interviewContext && (
//         <MockInterview
//           analysis={analysis}
//           apiKey={apiKey}
//           interviewContext={interviewContext}
//           onClose={() => setShowInterview(false)}
//         />
//       )}
//     </div>
//   );
// }
