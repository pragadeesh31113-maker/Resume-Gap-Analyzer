import React, { useState } from 'react';
import { Search } from 'lucide-react';
import InputSection from './InputSection';
import AnalysisResults from './AnalysisResults';
import { analyzeResume } from '../utils/analyzer';

export default function ResumeGapAnalyzer() {
  const [resume, setResume] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState(null);

  const handleAnalyze = async () => {
    if (!resume.trim() || !jobDescription.trim()) {
      setError('Please provide both resume and job description');
      return;
    }

    setAnalyzing(true);
    setError(null);
    setAnalysis(null);

    try {
      const result = await analyzeResume(resume, jobDescription);
      setAnalysis(result);
    } catch (err) {
      console.error('Analysis error:', err);
      setError('Analysis failed. Please check your API key and try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleReset = () => {
    setAnalysis(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-3">
            <Search className="w-10 h-10 text-indigo-600" />
            <h1 className="text-4xl font-bold text-gray-900">Resume Gap Analyzer</h1>
          </div>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Get objective, actionable feedback on how your resume matches a job description
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-center">
            {error}
          </div>
        )}

        {!analysis ? (
          <>
            <InputSection
              resume={resume}
              setResume={setResume}
              jobDescription={jobDescription}
              setJobDescription={setJobDescription}
              apiKey={import.meta.env.VITE_GEMINI_API_KEY_ANALYZER}
            />

            <div className="text-center mt-6">
              <button
                onClick={handleAnalyze}
                disabled={analyzing}
                className="px-8 py-4 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-400 transition-colors shadow-lg"
              >
                {analyzing ? 'Analyzing...' : 'Analyze Gap'}
              </button>
            </div>
          </>
        ) : (
          <>
            <button
              onClick={handleReset}
              className="mb-6 px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              ← Analyze Another
            </button>
            <AnalysisResults
              analysis={analysis}
              apiKey={{
                analyzer: import.meta.env.VITE_GEMINI_API_KEY_ANALYZER,
                interview: import.meta.env.VITE_GEMINI_API_KEY_INTERVIEW,
                rewriter: import.meta.env.VITE_GEMINI_API_KEY_REWRITER
              }}
              resume={resume}
              jobDescription={jobDescription}
            />
          </>
        )}
      </div>
    </div>
  );
}

// import React, { useState } from 'react';
// import { Search } from 'lucide-react';
// import InputSection from './InputSection';
// import AnalysisResults from './AnalysisResults';
// import { analyzeResume } from '../utils/analyzer';

// export default function ResumeGapAnalyzer() {
//   const [resume, setResume] = useState('');
//   const [jobDescription, setJobDescription] = useState('');
//   const [analyzing, setAnalyzing] = useState(false);
//   const [analysis, setAnalysis] = useState(null);
//   const [error, setError] = useState(null);

//   const handleAnalyze = async () => {
//     if (!resume.trim() || !jobDescription.trim()) {
//       setError('Please provide both resume and job description');
//       return;
//     }

//     setAnalyzing(true);
//     setError(null);
//     setAnalysis(null);

//     try {
//       const result = await analyzeResume(resume, jobDescription);
//       setAnalysis(result);
//     } catch (err) {
//       console.error('Analysis error:', err);
//       setError('Analysis failed. Please check your API key and try again.');
//     } finally {
//       setAnalyzing(false);
//     }
//   };

//   const handleReset = () => {
//     setAnalysis(null);
//     setError(null);
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
//       <div className="max-w-7xl mx-auto">
//         <div className="text-center mb-8">
//           <div className="flex items-center justify-center gap-3 mb-3">
//             <Search className="w-10 h-10 text-indigo-600" />
//             <h1 className="text-4xl font-bold text-gray-900">Resume Gap Analyzer</h1>
//           </div>
//           <p className="text-gray-600 max-w-2xl mx-auto">
//             Get objective, actionable feedback on how your resume matches a job description
//           </p>
//         </div>

//         {error && (
//           <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-center">
//             {error}
//           </div>
//         )}

//         {!analysis ? (
//           <>
//             <InputSection
//               resume={resume}
//               setResume={setResume}
//               jobDescription={jobDescription}
//               setJobDescription={setJobDescription}
//               apiKey={import.meta.env.VITE_GEMINI_API_KEY}
//             />

//             <div className="text-center mt-6">
//               <button
//                 onClick={handleAnalyze}
//                 disabled={analyzing}
//                 className="px-8 py-4 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-400 transition-colors shadow-lg"
//               >
//                 {analyzing ? 'Analyzing...' : 'Analyze Gap'}
//               </button>
//             </div>
//           </>
//         ) : (
//           <>
//             <button
//               onClick={handleReset}
//               className="mb-6 px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
//             >
//               ← Analyze Another
//             </button>
//             <AnalysisResults analysis={analysis} apiKey={import.meta.env.VITE_GEMINI_API_KEY} />
//           </>
//         )}
//       </div>
//     </div>
//   );
// }