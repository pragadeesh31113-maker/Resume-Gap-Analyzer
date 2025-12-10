import React, { useState, useEffect } from 'react';
import { Sparkles, Copy, Check, RefreshCw, ArrowRight, Loader } from 'lucide-react';
import { parseResumeBullets, rewriteBulletPoint } from '../utils/bulletRewriter';

export default function ResumeRewriter({ resume, jobDescription, apiKey, analysis, onClose }) {
    const [bullets, setBullets] = useState([]);
    const [selectedBullets, setSelectedBullets] = useState(new Set());
    const [rewrittenBullets, setRewrittenBullets] = useState({});
    const [loading, setLoading] = useState({});
    const [copied, setCopied] = useState({});

    useEffect(() => {
        const parsed = parseResumeBullets(resume);
        setBullets(parsed);
    }, [resume]);

    const toggleBulletSelection = (bulletId) => {
        const newSelected = new Set(selectedBullets);
        if (newSelected.has(bulletId)) {
            newSelected.delete(bulletId);
        } else {
            newSelected.add(bulletId);
        }
        setSelectedBullets(newSelected);
    };

    const selectAll = () => {
        setSelectedBullets(new Set(bullets.map(b => b.id)));
    };

    const deselectAll = () => {
        setSelectedBullets(new Set());
    };

    const rewriteSingleBullet = async (bullet) => {
        setLoading(prev => ({ ...prev, [bullet.id]: true }));

        try {
            const result = await rewriteBulletPoint(bullet.original, jobDescription, apiKey, analysis);
            setRewrittenBullets(prev => ({
                ...prev,
                [bullet.id]: result
            }));
        } catch (error) {
            console.error('Rewrite error:', error);
        } finally {
            setLoading(prev => ({ ...prev, [bullet.id]: false }));
        }
    };

    const rewriteSelected = async () => {
        for (const bulletId of selectedBullets) {
            const bullet = bullets.find(b => b.id === bulletId);
            if (bullet && !rewrittenBullets[bulletId]) {
                await rewriteSingleBullet(bullet);
            }
        }
    };

    const copyToClipboard = (text, bulletId) => {
        navigator.clipboard.writeText(text);
        setCopied(prev => ({ ...prev, [bulletId]: true }));
        setTimeout(() => {
            setCopied(prev => ({ ...prev, [bulletId]: false }));
        }, 2000);
    };

    const copyAllRewritten = () => {
        const allRewritten = bullets
            .filter(b => rewrittenBullets[b.id])
            .map(b => `• ${rewrittenBullets[b.id].rewritten}`)
            .join('\n');

        navigator.clipboard.writeText(allRewritten);
        setCopied({ all: true });
        setTimeout(() => setCopied({ all: false }), 2000);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-6 z-50 overflow-y-auto">
            <div className="bg-white rounded-lg shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-6 rounded-t-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <Sparkles className="w-8 h-8" />
                                <h2 className="text-3xl font-bold">AI Resume Enhancer</h2>
                            </div>
                            <p className="text-purple-100">
                                Transform your bullet points with AI-powered optimization
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-white hover:text-purple-200 transition-colors text-2xl"
                        >
                            ✕
                        </button>
                    </div>
                </div>

                {/* Instructions */}
                <div className="p-6 bg-blue-50 border-b border-blue-100">
                    <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-4 mb-4">
                        <h4 className="font-semibold text-yellow-900 mb-2 flex items-center gap-2">
                            ⚠️ Honesty First
                        </h4>
                        <p className="text-sm text-yellow-800">
                            This tool enhances <strong>how you present</strong> your real experience. It will:
                        </p>
                        <ul className="text-sm text-yellow-800 mt-2 space-y-1 ml-4">
                            <li>✓ Use stronger action verbs for what you actually did</li>
                            <li>✓ Add relevant keywords that naturally fit your work</li>
                            <li>✓ Suggest metrics with placeholders like [X%] for you to fill in</li>
                            <li>✗ Never fabricate accomplishments you didn't achieve</li>
                            <li>✗ Never add technologies you didn't use</li>
                        </ul>
                        <p className="text-xs text-yellow-700 mt-2 italic">
                            Always review and verify every enhanced bullet before using it.
                        </p>
                    </div>

                    <div className="flex items-start justify-between">
                        <div>
                            <h3 className="font-semibold text-blue-900 mb-2">How it works:</h3>
                            <ol className="text-sm text-blue-800 space-y-1">
                                <li>1. Select bullet points you want to improve</li>
                                <li>2. Click "Enhance Selected" or enhance individually</li>
                                <li>3. Review AI improvements - fill in any [placeholders] with real data</li>
                                <li>4. Copy enhanced versions to your resume</li>
                            </ol>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={selectAll}
                                className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors font-medium"
                            >
                                Select All
                            </button>
                            <button
                                onClick={deselectAll}
                                className="px-4 py-2 bg-gray-600 text-white text-sm rounded-lg hover:bg-gray-700 transition-colors font-medium"
                            >
                                Deselect All
                            </button>
                        </div>
                    </div>
                </div>

                {/* Action Bar */}
                {selectedBullets.size > 0 && (
                    <div className="sticky top-[120px] p-4 bg-indigo-50 border-b border-indigo-100 flex items-center justify-between">
                        <span className="text-sm font-medium text-indigo-900">
                            {selectedBullets.size} bullet{selectedBullets.size !== 1 ? 's' : ''} selected
                        </span>
                        <div className="flex gap-3">
                            <button
                                onClick={rewriteSelected}
                                disabled={Object.keys(loading).some(k => loading[k])}
                                className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:bg-gray-400 transition-colors flex items-center gap-2"
                            >
                                <Sparkles className="w-4 h-4" />
                                Enhance Selected
                            </button>
                            {Object.keys(rewrittenBullets).length > 0 && (
                                <button
                                    onClick={copyAllRewritten}
                                    className="px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center gap-2"
                                >
                                    {copied.all ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                    Copy All Enhanced
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {/* Bullets List */}
                <div className="p-6 space-y-4">
                    {bullets.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            <p>No bullet points detected in your resume.</p>
                            <p className="text-sm mt-2">Make sure your resume has bullet points starting with -, •, or *</p>
                        </div>
                    ) : (
                        bullets.map((bullet) => (
                            <div
                                key={bullet.id}
                                className={`border rounded-lg transition-all ${selectedBullets.has(bullet.id)
                                    ? 'border-indigo-400 bg-indigo-50'
                                    : 'border-gray-200 bg-white'
                                    }`}
                            >
                                {/* Bullet Header */}
                                <div className="p-4 flex items-start gap-3">
                                    <input
                                        type="checkbox"
                                        checked={selectedBullets.has(bullet.id)}
                                        onChange={() => toggleBulletSelection(bullet.id)}
                                        className="mt-1 w-4 h-4 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500"
                                    />
                                    <div className="flex-1">
                                        {/* Original Bullet */}
                                        <div className="mb-3">
                                            <div className="text-xs font-medium text-gray-500 mb-1">ORIGINAL</div>
                                            <p className="text-gray-800">{bullet.original}</p>
                                        </div>

                                        {/* Rewritten Version */}
                                        {rewrittenBullets[bullet.id] && (
                                            <>
                                                <div className="flex items-center gap-2 my-2">
                                                    <ArrowRight className="w-5 h-5 text-green-600" />
                                                    <div className="flex-1 h-px bg-gradient-to-r from-green-400 to-transparent"></div>
                                                </div>

                                                <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                                                    <div className="text-xs font-medium text-green-700 mb-2">ENHANCED</div>
                                                    <p className="text-gray-900 font-medium mb-3">
                                                        {rewrittenBullets[bullet.id].rewritten}
                                                    </p>

                                                    {/* Improvements */}
                                                    {rewrittenBullets[bullet.id].improvements?.length > 0 && (
                                                        <div className="mb-3">
                                                            <div className="text-xs font-medium text-green-700 mb-1">Improvements:</div>
                                                            <ul className="text-xs text-green-800 space-y-1">
                                                                {rewrittenBullets[bullet.id].improvements.map((imp, idx) => (
                                                                    <li key={idx} className="flex items-start gap-1">
                                                                        <span className="text-green-600">✓</span>
                                                                        <span>{imp}</span>
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        </div>
                                                    )}

                                                    {/* Keywords Added */}
                                                    {rewrittenBullets[bullet.id].keywords_added?.length > 0 && (
                                                        <div className="mb-3">
                                                            <span className="text-xs text-green-700 font-medium">Keywords Added:</span>
                                                            <div className="flex flex-wrap gap-2 mt-1">
                                                                {rewrittenBullets[bullet.id].keywords_added.map((kw, idx) => (
                                                                    <span
                                                                        key={idx}
                                                                        className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full"
                                                                    >
                                                                        {kw}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* Gaps Addressed */}
                                                    {rewrittenBullets[bullet.id].gaps_addressed?.length > 0 && (
                                                        <div className="mb-3 bg-purple-50 border border-purple-200 rounded p-3">
                                                            <div className="text-xs font-medium text-purple-800 mb-2 flex items-center gap-1">
                                                                🎯 Missing Skills Now Addressed:
                                                            </div>
                                                            <div className="flex flex-wrap gap-2">
                                                                {rewrittenBullets[bullet.id].gaps_addressed.map((gap, idx) => (
                                                                    <span
                                                                        key={idx}
                                                                        className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded font-medium"
                                                                    >
                                                                        ✓ {gap}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* Suggestions for Metrics */}
                                                    {rewrittenBullets[bullet.id].suggestions?.length > 0 && (
                                                        <div className="mb-3 bg-yellow-50 border border-yellow-200 rounded p-3">
                                                            <div className="text-xs font-medium text-yellow-800 mb-1 flex items-center gap-1">
                                                                💡 Suggestions to Make This Even Better:
                                                            </div>
                                                            <ul className="text-xs text-yellow-900 space-y-1">
                                                                {rewrittenBullets[bullet.id].suggestions.map((sug, idx) => (
                                                                    <li key={idx} className="flex items-start gap-1">
                                                                        <span>•</span>
                                                                        <span>{sug}</span>
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        </div>
                                                    )}

                                                    {/* Honesty Note */}
                                                    {rewrittenBullets[bullet.id].honesty_check && (
                                                        <div className="mb-3 bg-blue-50 border border-blue-200 rounded p-2">
                                                            <p className="text-xs text-blue-800">
                                                                ℹ️ {rewrittenBullets[bullet.id].honesty_check}
                                                            </p>
                                                        </div>
                                                    )}

                                                    {/* Copy Button */}
                                                    <button
                                                        onClick={() => copyToClipboard(rewrittenBullets[bullet.id].rewritten, bullet.id)}
                                                        className="flex items-center gap-2 px-3 py-1.5 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors"
                                                    >
                                                        {copied[bullet.id] ? (
                                                            <>
                                                                <Check className="w-4 h-4" />
                                                                Copied!
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Copy className="w-4 h-4" />
                                                                Copy Enhanced
                                                            </>
                                                        )}
                                                    </button>
                                                </div>
                                            </>
                                        )}
                                    </div>

                                    {/* Individual Action Button */}
                                    <div>
                                        {loading[bullet.id] ? (
                                            <div className="p-2">
                                                <Loader className="w-5 h-5 animate-spin text-indigo-600" />
                                            </div>
                                        ) : !rewrittenBullets[bullet.id] ? (
                                            <button
                                                onClick={() => rewriteSingleBullet(bullet)}
                                                className="px-3 py-2 bg-indigo-100 text-indigo-700 rounded hover:bg-indigo-200 transition-colors flex items-center gap-2 text-sm font-medium"
                                            >
                                                <Sparkles className="w-4 h-4" />
                                                Enhance
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => rewriteSingleBullet(bullet)}
                                                className="px-3 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors flex items-center gap-2 text-sm"
                                            >
                                                <RefreshCw className="w-4 h-4" />
                                                Retry
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer */}
                <div className="sticky bottom-0 p-6 bg-gray-50 border-t border-gray-200 rounded-b-lg flex justify-between items-center">
                    <p className="text-sm text-gray-600">
                        💡 Tip: Enhanced bullets are optimized with job keywords and metrics
                    </p>
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700 transition-colors"
                    >
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
}

// import React, { useState, useEffect } from 'react';
// import { Sparkles, Copy, Check, RefreshCw, ArrowRight, Loader } from 'lucide-react';
// import { parseResumeBullets, rewriteBulletPoint } from '../utils/bulletRewriter';

// export default function ResumeRewriter({ resume, jobDescription, apiKey, onClose }) {
//     const [bullets, setBullets] = useState([]);
//     const [selectedBullets, setSelectedBullets] = useState(new Set());
//     const [rewrittenBullets, setRewrittenBullets] = useState({});
//     const [loading, setLoading] = useState({});
//     const [copied, setCopied] = useState({});

//     useEffect(() => {
//         const parsed = parseResumeBullets(resume);
//         setBullets(parsed);
//     }, [resume]);

//     const toggleBulletSelection = (bulletId) => {
//         const newSelected = new Set(selectedBullets);
//         if (newSelected.has(bulletId)) {
//             newSelected.delete(bulletId);
//         } else {
//             newSelected.add(bulletId);
//         }
//         setSelectedBullets(newSelected);
//     };

//     const selectAll = () => {
//         setSelectedBullets(new Set(bullets.map(b => b.id)));
//     };

//     const deselectAll = () => {
//         setSelectedBullets(new Set());
//     };

//     const rewriteSingleBullet = async (bullet) => {
//         setLoading(prev => ({ ...prev, [bullet.id]: true }));

//         try {
//             const result = await rewriteBulletPoint(bullet.original, jobDescription, apiKey);
//             setRewrittenBullets(prev => ({
//                 ...prev,
//                 [bullet.id]: result
//             }));
//         } catch (error) {
//             console.error('Rewrite error:', error);
//         } finally {
//             setLoading(prev => ({ ...prev, [bullet.id]: false }));
//         }
//     };

//     const rewriteSelected = async () => {
//         for (const bulletId of selectedBullets) {
//             const bullet = bullets.find(b => b.id === bulletId);
//             if (bullet && !rewrittenBullets[bulletId]) {
//                 await rewriteSingleBullet(bullet);
//             }
//         }
//     };

//     const copyToClipboard = (text, bulletId) => {
//         navigator.clipboard.writeText(text);
//         setCopied(prev => ({ ...prev, [bulletId]: true }));
//         setTimeout(() => {
//             setCopied(prev => ({ ...prev, [bulletId]: false }));
//         }, 2000);
//     };

//     const copyAllRewritten = () => {
//         const allRewritten = bullets
//             .filter(b => rewrittenBullets[b.id])
//             .map(b => `• ${rewrittenBullets[b.id].rewritten}`)
//             .join('\n');

//         navigator.clipboard.writeText(allRewritten);
//         setCopied({ all: true });
//         setTimeout(() => setCopied({ all: false }), 2000);
//     };

//     return (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-6 z-50 overflow-y-auto">
//             <div className="bg-white rounded-lg shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
//                 {/* Header */}
//                 <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-6 rounded-t-lg">
//                     <div className="flex items-center justify-between">
//                         <div>
//                             <div className="flex items-center gap-3 mb-2">
//                                 <Sparkles className="w-8 h-8" />
//                                 <h2 className="text-3xl font-bold">AI Resume Enhancer</h2>
//                             </div>
//                             <p className="text-purple-100">
//                                 Transform your bullet points with AI-powered optimization
//                             </p>
//                         </div>
//                         <button
//                             onClick={onClose}
//                             className="text-white hover:text-purple-200 transition-colors text-2xl"
//                         >
//                             ✕
//                         </button>
//                     </div>
//                 </div>

//                 {/* Instructions */}
//                 <div className="p-6 bg-blue-50 border-b border-blue-100">
//                     <div className="flex items-start justify-between">
//                         <div>
//                             <h3 className="font-semibold text-blue-900 mb-2">How it works:</h3>
//                             <ol className="text-sm text-blue-800 space-y-1">
//                                 <li>1. Select bullet points you want to improve</li>
//                                 <li>2. Click "Enhance Selected" or enhance individually</li>
//                                 <li>3. Review AI improvements with before/after comparison</li>
//                                 <li>4. Copy enhanced versions to your resume</li>
//                             </ol>
//                         </div>
//                         <div className="flex gap-2">
//                             <button
//                                 onClick={selectAll}
//                                 className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors font-medium"
//                             >
//                                 Select All
//                             </button>
//                             <button
//                                 onClick={deselectAll}
//                                 className="px-4 py-2 bg-gray-600 text-white text-sm rounded-lg hover:bg-gray-700 transition-colors font-medium"
//                             >
//                                 Deselect All
//                             </button>
//                         </div>
//                     </div>
//                 </div>

//                 {/* Action Bar */}
//                 {selectedBullets.size > 0 && (
//                     <div className="sticky top-[120px] p-4 bg-indigo-50 border-b border-indigo-100 flex items-center justify-between">
//                         <span className="text-sm font-medium text-indigo-900">
//                             {selectedBullets.size} bullet{selectedBullets.size !== 1 ? 's' : ''} selected
//                         </span>
//                         <div className="flex gap-3">
//                             <button
//                                 onClick={rewriteSelected}
//                                 disabled={Object.keys(loading).some(k => loading[k])}
//                                 className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:bg-gray-400 transition-colors flex items-center gap-2"
//                             >
//                                 <Sparkles className="w-4 h-4" />
//                                 Enhance Selected
//                             </button>
//                             {Object.keys(rewrittenBullets).length > 0 && (
//                                 <button
//                                     onClick={copyAllRewritten}
//                                     className="px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center gap-2"
//                                 >
//                                     {copied.all ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
//                                     Copy All Enhanced
//                                 </button>
//                             )}
//                         </div>
//                     </div>
//                 )}

//                 {/* Bullets List */}
//                 <div className="p-6 space-y-4">
//                     {bullets.length === 0 ? (
//                         <div className="text-center py-12 text-gray-500">
//                             <p>No bullet points detected in your resume.</p>
//                             <p className="text-sm mt-2">Make sure your resume has bullet points starting with -, •, or *</p>
//                         </div>
//                     ) : (
//                         bullets.map((bullet) => (
//                             <div
//                                 key={bullet.id}
//                                 className={`border rounded-lg transition-all ${selectedBullets.has(bullet.id)
//                                     ? 'border-indigo-400 bg-indigo-50'
//                                     : 'border-gray-200 bg-white'
//                                     }`}
//                             >
//                                 {/* Bullet Header */}
//                                 <div className="p-4 flex items-start gap-3">
//                                     <input
//                                         type="checkbox"
//                                         checked={selectedBullets.has(bullet.id)}
//                                         onChange={() => toggleBulletSelection(bullet.id)}
//                                         className="mt-1 w-4 h-4 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500"
//                                     />
//                                     <div className="flex-1">
//                                         {/* Original Bullet */}
//                                         <div className="mb-3">
//                                             <div className="text-xs font-medium text-gray-500 mb-1">ORIGINAL</div>
//                                             <p className="text-gray-800">{bullet.original}</p>
//                                         </div>

//                                         {/* Rewritten Version */}
//                                         {rewrittenBullets[bullet.id] && (
//                                             <>
//                                                 <div className="flex items-center gap-2 my-2">
//                                                     <ArrowRight className="w-5 h-5 text-green-600" />
//                                                     <div className="flex-1 h-px bg-gradient-to-r from-green-400 to-transparent"></div>
//                                                 </div>

//                                                 <div className="bg-green-50 rounded-lg p-4 border border-green-200">
//                                                     <div className="text-xs font-medium text-green-700 mb-2">ENHANCED</div>
//                                                     <p className="text-gray-900 font-medium mb-3">
//                                                         {rewrittenBullets[bullet.id].rewritten}
//                                                     </p>

//                                                     {/* Improvements */}
//                                                     {rewrittenBullets[bullet.id].improvements?.length > 0 && (
//                                                         <div className="mb-3">
//                                                             <div className="text-xs font-medium text-green-700 mb-1">Improvements:</div>
//                                                             <ul className="text-xs text-green-800 space-y-1">
//                                                                 {rewrittenBullets[bullet.id].improvements.map((imp, idx) => (
//                                                                     <li key={idx} className="flex items-start gap-1">
//                                                                         <span className="text-green-600">✓</span>
//                                                                         <span>{imp}</span>
//                                                                     </li>
//                                                                 ))}
//                                                             </ul>
//                                                         </div>
//                                                     )}

//                                                     {/* Keywords Added */}
//                                                     {rewrittenBullets[bullet.id].keywords_added?.length > 0 && (
//                                                         <div className="flex flex-wrap gap-2 mb-3">
//                                                             {rewrittenBullets[bullet.id].keywords_added.map((kw, idx) => (
//                                                                 <span
//                                                                     key={idx}
//                                                                     className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full"
//                                                                 >
//                                                                     {kw}
//                                                                 </span>
//                                                             ))}
//                                                         </div>
//                                                     )}

//                                                     {/* Copy Button */}
//                                                     <button
//                                                         onClick={() => copyToClipboard(rewrittenBullets[bullet.id].rewritten, bullet.id)}
//                                                         className="flex items-center gap-2 px-3 py-1.5 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors"
//                                                     >
//                                                         {copied[bullet.id] ? (
//                                                             <>
//                                                                 <Check className="w-4 h-4" />
//                                                                 Copied!
//                                                             </>
//                                                         ) : (
//                                                             <>
//                                                                 <Copy className="w-4 h-4" />
//                                                                 Copy Enhanced
//                                                             </>
//                                                         )}
//                                                     </button>
//                                                 </div>
//                                             </>
//                                         )}
//                                     </div>

//                                     {/* Individual Action Button */}
//                                     <div>
//                                         {loading[bullet.id] ? (
//                                             <div className="p-2">
//                                                 <Loader className="w-5 h-5 animate-spin text-indigo-600" />
//                                             </div>
//                                         ) : !rewrittenBullets[bullet.id] ? (
//                                             <button
//                                                 onClick={() => rewriteSingleBullet(bullet)}
//                                                 className="px-3 py-2 bg-indigo-100 text-indigo-700 rounded hover:bg-indigo-200 transition-colors flex items-center gap-2 text-sm font-medium"
//                                             >
//                                                 <Sparkles className="w-4 h-4" />
//                                                 Enhance
//                                             </button>
//                                         ) : (
//                                             <button
//                                                 onClick={() => rewriteSingleBullet(bullet)}
//                                                 className="px-3 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors flex items-center gap-2 text-sm"
//                                             >
//                                                 <RefreshCw className="w-4 h-4" />
//                                                 Retry
//                                             </button>
//                                         )}
//                                     </div>
//                                 </div>
//                             </div>
//                         ))
//                     )}
//                 </div>

//                 {/* Footer */}
//                 <div className="sticky bottom-0 p-6 bg-gray-50 border-t border-gray-200 rounded-b-lg flex justify-between items-center">
//                     <p className="text-sm text-gray-600">
//                         💡 Tip: Enhanced bullets are optimized with job keywords and metrics
//                     </p>
//                     <button
//                         onClick={onClose}
//                         className="px-6 py-2 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700 transition-colors"
//                     >
//                         Done
//                     </button>
//                 </div>
//             </div>
//         </div>
//     );
// }