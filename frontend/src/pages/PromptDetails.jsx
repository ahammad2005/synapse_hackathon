import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { ChevronLeft, CheckCircle2, XCircle, AlertTriangle, Database, Send } from 'lucide-react';

const PromptDetails = () => {
    const { id } = useParams();
    const [prompt, setPrompt] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchPrompt = async () => {
            try {
                const { data } = await api.get(`/prompts/${id}`);
                setPrompt(data);
            } catch (error) {
                console.error('Error:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchPrompt();

        // Polling if still processing
        const interval = setInterval(() => {
            if (prompt && !['COMPLETED', 'FAILED'].includes(prompt.status)) {
                fetchPrompt();
            }
        }, 3000);

        return () => clearInterval(interval);
    }, [id, prompt?.status, prompt]);

    if (loading) return <div className="flex justify-center p-24"><span className="loading loading-ring loading-lg text-indigo-500 scale-150"></span></div>;

    const getStatusInfo = (status) => {
        switch (status) {
            case 'QUEUED': return { icon: <Database className="animate-pulse" />, text: 'Job Registered', color: 'text-blue-500', sub: 'Waiting for available compute...' };
            case 'RUNNING': return { icon: <Send className="animate-spin" />, text: 'Inference Active', color: 'text-indigo-500', sub: 'Running against test datasets...' };
            case 'SCORING': return { icon: <CheckCircle2 className="animate-bounce" />, text: 'Calculating Metrics', color: 'text-purple-500', sub: 'Analyzing precision and format...' };
            case 'COMPLETED': return { icon: <CheckCircle2 />, text: 'Evaluation Finalized', color: 'text-emerald-500', sub: 'Performance records updated.' };
            default: return { icon: <XCircle />, text: 'System Failure', color: 'text-red-500', sub: 'Internal processing error.' };
        }
    };

    const statusInfo = getStatusInfo(prompt.status);

    return (
        <div className="container mx-auto px-6 py-24 max-w-6xl animate-[fadeIn_0.4s_ease-out_forwards]">
            <button
                onClick={() => navigate('/')}
                className="btn btn-ghost btn-sm mb-8 gap-2 hover:bg-slate-100 rounded-xl transition-all text-slate-500 hover:text-slate-800 font-semibold"
            >
                <ChevronLeft size={18} /> Back to Dashboard
            </button>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
                <div className="xl:col-span-2 space-y-10">
                    <div className="bg-white border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-2px_rgba(0,0,0,0.05)] rounded-[1.25rem] transition-all duration-200 hover:shadow-[0_10px_15px_-3px_rgba(0,0,0,0.05),0_4px_6px_-4px_rgba(0,0,0,0.05)] rounded-[2.5rem] bg-white overflow-hidden shadow-xl">
                        <div className="card-body p-10">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-1.5 h-6 bg-indigo-500 rounded-full"></div>
                                <h2 className="text-2xl font-bold uppercase tracking-tight text-slate-800">The Prompt</h2>
                            </div>
                            <pre className="bg-slate-50 p-8 rounded-[1.5rem] overflow-x-auto whitespace-pre-wrap font-mono text-sm leading-relaxed border border-slate-200 text-slate-700 shadow-inner">
                                {prompt.content}
                            </pre>
                        </div>
                    </div>

                    <div className="bg-white border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-2px_rgba(0,0,0,0.05)] rounded-[1.25rem] transition-all duration-200 hover:shadow-[0_10px_15px_-3px_rgba(0,0,0,0.05),0_4px_6px_-4px_rgba(0,0,0,0.05)] rounded-[2.5rem] bg-white overflow-hidden shadow-xl p-10">
                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-1.5 h-6 bg-purple-500 rounded-full"></div>
                            <h2 className="text-2xl font-bold uppercase tracking-tight text-slate-800">Execution Evidence</h2>
                        </div>
                        <div className="grid gap-4">
                            {prompt.status === 'COMPLETED' ? (
                                prompt.results.map((result, idx) => (
                                    <div key={idx} className="collapse collapse-plus bg-slate-50 border border-slate-100 rounded-2xl hover:bg-slate-100 transition-colors">
                                        <input type="checkbox" />
                                        <div className="collapse-title flex items-center justify-between pr-10 h-20">
                                            <div className="flex items-center gap-4">
                                                <div className={`p-2 rounded-xl border ${result.errorMessage ? 'bg-red-50 border-red-200 text-red-600' :
                                                    result.passed ? 'bg-emerald-50 border-emerald-200 text-emerald-600' :
                                                        'bg-amber-50 border-amber-200 text-amber-600'
                                                    }`}>
                                                    {result.errorMessage ? <XCircle size={20} /> :
                                                        result.passed ? <CheckCircle2 size={20} /> :
                                                            <AlertTriangle size={20} />}
                                                </div>
                                                <div>
                                                    <span className="font-bold tracking-tight text-lg text-slate-800">Test Case #{idx + 1}</span>
                                                    {result.similarity !== undefined && result.similarity !== null && (
                                                        <span className="ml-3 text-sm font-medium text-slate-500">
                                                            ({result.similarity.toFixed(1)}% match)
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className={`badge badge-lg border-0 font-black px-6 py-4 rounded-xl ${result.passed ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                                {result.passed ? 'PASSED' : 'FAILED'}
                                            </div>
                                        </div>
                                        <div className="collapse-content">
                                            {/* Test Case Input */}
                                            {result.testCase?.input && (
                                                <div className="py-4 px-4">
                                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Test Input</p>
                                                    <div className="bg-slate-100 p-4 rounded-xl border border-slate-200 text-slate-600 font-mono text-sm leading-relaxed whitespace-pre-wrap shadow-sm">
                                                        {result.testCase.input}
                                                    </div>
                                                </div>
                                            )}
                                            
                                            {/* Expected Output */}
                                            {result.testCase?.expectedOutput && (
                                                <div className="py-4 px-4">
                                                    <p className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-3">Expected Output</p>
                                                    <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-200 text-emerald-700 font-mono text-sm leading-relaxed whitespace-pre-wrap shadow-sm">
                                                        {result.testCase.expectedOutput}
                                                    </div>
                                                </div>
                                            )}
                                            
                                            {/* Model Output */}
                                            <div className="py-4 px-4">
                                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Your Output</p>
                                                <div className={`p-6 rounded-2xl border font-mono text-sm leading-relaxed whitespace-pre-wrap shadow-sm ${
                                                    result.passed ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 
                                                    result.errorMessage ? 'bg-red-50 border-red-200 text-red-600' :
                                                    'bg-white border border-slate-200 text-slate-600'
                                                }`}>
                                                    {result.rawOutput || result.errorMessage || 'System did not return any output.'}
                                                </div>
                                            </div>
                                            
                                            {/* Similarity Score Bar */}
                                            {result.similarity !== undefined && result.similarity !== null && (
                                                <div className="py-4 px-4">
                                                    <div className="flex items-center justify-between mb-2">
                                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Similarity Score</p>
                                                        <span className="text-sm font-bold text-slate-600">{result.similarity.toFixed(1)}%</span>
                                                    </div>
                                                    <div className="w-full bg-slate-200 rounded-full h-3">
                                                        <div 
                                                            className={`h-3 rounded-full transition-all ${
                                                                result.similarity >= 85 ? 'bg-emerald-500' :
                                                                result.similarity >= 50 ? 'bg-amber-500' : 'bg-red-500'
                                                            }`} 
                                                            style={{ width: `${result.similarity}%` }}
                                                        ></div>
                                                    </div>
                                                    <p className="text-xs text-slate-400 mt-2">
                                                        {result.similarity >= 85 ? '✓ Meets the 85% threshold for passing' :
                                                         result.similarity >= 50 ? '⚠ Partial match - needs improvement to reach 85%' :
                                                         '✗ Below 50% similarity - significant changes needed'}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="py-20 flex flex-col items-center opacity-60 text-slate-500 italic font-medium">
                                    <p>Detailed evidence will be displayed once execution completes...</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="space-y-10">
                    <div className="bg-white border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-2px_rgba(0,0,0,0.05)] rounded-[1.25rem] transition-all duration-200 hover:shadow-[0_10px_15px_-3px_rgba(0,0,0,0.05),0_4px_6px_-4px_rgba(0,0,0,0.05)] rounded-[2.5rem] bg-white border border-slate-100 p-10 relative overflow-hidden group shadow-xl">
                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 to-purple-50 opacity-50"></div>

                        <div className="relative text-center">
                            <h2 className="font-bold text-xs text-slate-400 uppercase tracking-[0.3em] mb-8">Performance Scorecard</h2>

                            {prompt.score ? (
                                <div className="space-y-10">
                                    <div className="relative py-4">
                                        <div className="text-8xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 animate-pulse">
                                            {prompt.score.finalWeighted.toFixed(0)}<span className="text-3xl text-slate-400">%</span>
                                        </div>
                                        <div className="text-[0.65rem] font-black uppercase tracking-[0.4em] text-slate-400 mt-4 leading-relaxed">
                                            Final Weighted Index
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-10">
                                        <div className="text-center">
                                            <p className="text-lg font-black text-indigo-600">{prompt.score.accuracy.toFixed(0)}%</p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Accuracy</p>
                                        </div>
                                        <div className="text-center border-x border-slate-100 px-2">
                                            <p className="text-lg font-black text-purple-600">{prompt.score.format.toFixed(0)}%</p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Format</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="text-lg font-black text-blue-500">{prompt.score.consistency.toFixed(0)}%</p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Logic</p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="py-12 flex flex-col items-center">
                                    <div className={`p-6 rounded-3xl bg-slate-50 border border-slate-100 mb-6 ${statusInfo.color}`}>
                                        {React.cloneElement(statusInfo.icon, { size: 48 })}
                                    </div>
                                    <p className={`font-black tracking-tight text-xl mb-2 ${statusInfo.color}`}>{statusInfo.text}</p>
                                    <p className="text-xs text-slate-500 font-medium px-4">{statusInfo.sub}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="bg-white border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-2px_rgba(0,0,0,0.05)] rounded-[1.25rem] transition-all duration-200 hover:shadow-[0_10px_15px_-3px_rgba(0,0,0,0.05),0_4px_6px_-4px_rgba(0,0,0,0.05)] rounded-[2.5rem] bg-white border border-slate-100 p-10 shadow-xl">
                        <h3 className="font-bold text-sm uppercase tracking-widest text-slate-400 mb-10 text-center">Processing Pipeline</h3>
                        <ul className="steps steps-vertical w-full text-sm">
                            <li className={`step step-primary after:!bg-indigo-100`}>
                                <span className="pl-4 font-bold text-slate-800">Source Submitted</span>
                            </li>
                            <li className={`step ${['QUEUED', 'RUNNING', 'SCORING', 'COMPLETED'].includes(prompt.status) ? 'step-primary' : ''} after:!bg-indigo-100`}>
                                <span className="pl-4 font-bold text-slate-800">Orchestrator Queued</span>
                            </li>
                            <li className={`step ${['RUNNING', 'SCORING', 'COMPLETED'].includes(prompt.status) ? 'step-primary' : ''} after:!bg-indigo-100`}>
                                <span className="pl-4 font-bold text-slate-800">AI Kernel Inference</span>
                            </li>
                            <li className={`step ${['SCORING', 'COMPLETED'].includes(prompt.status) ? 'step-primary' : ''} after:!bg-indigo-100`}>
                                <span className="pl-4 font-bold text-slate-800">Metric Calculation</span>
                            </li>
                            <li className={`step ${prompt.status === 'COMPLETED' ? 'step-primary' : ''} after:!bg-indigo-100`}>
                                <span className="pl-4 font-bold text-slate-800">Evaluation Finalized</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PromptDetails;
