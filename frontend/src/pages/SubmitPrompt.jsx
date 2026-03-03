import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { Send, ChevronLeft } from 'lucide-react';

const SubmitPrompt = () => {
    const { id } = useParams();
    const [challenge, setChallenge] = useState(null);
    const [content, setContent] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchChallenge = async () => {
            try {
                const { data } = await api.get(`/challenges/${id}`);
                setChallenge(data);
            } catch (error) {
                console.error('Error:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchChallenge();
    }, [id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const { data } = await api.post('/prompts/submit', { challengeId: id, content });
            navigate(`/status/${data.id}`);
        } catch {
            alert('Error submitting prompt');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="flex justify-center p-24"><span className="loading loading-spinner loading-lg text-primary"></span></div>;

    return (
        <div className="container mx-auto px-6 py-24 max-w-4xl animate-[fadeIn_0.4s_ease-out_forwards]">
            <button
                onClick={() => navigate('/')}
                className="btn btn-ghost btn-sm mb-8 gap-2 hover:bg-slate-100 rounded-xl transition-all text-slate-500 hover:text-slate-800 font-semibold"
            >
                <ChevronLeft size={18} /> Back to Dashboard
            </button>

            <div className="bg-white border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-2px_rgba(0,0,0,0.05)] rounded-[1.25rem] transition-all duration-200 hover:shadow-[0_10px_15px_-3px_rgba(0,0,0,0.05),0_4px_6px_-4px_rgba(0,0,0,0.05)] overflow-hidden rounded-[2.5rem] relative bg-white">
                <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500"></div>

                <div className="card-body p-10 lg:p-14">
                    <div className="mb-10">
                        <h1 className="text-4xl font-extrabold mb-3 leading-tight text-slate-900 tracking-tight">{challenge?.title}</h1>
                        <p className="text-slate-500 text-lg leading-relaxed font-medium">{challenge?.description}</p>
                    </div>

                    <div className="bg-slate-50 border border-slate-100 p-6 rounded-3xl mb-10 flex items-start gap-4">
                        <div className="bg-indigo-100 p-2 rounded-xl text-indigo-600 mt-1">
                            <Send size={20} />
                        </div>
                        <div>
                            <h3 className="font-bold text-sm uppercase tracking-widest text-slate-400 mb-1">Mission Instructions</h3>
                            <p className="text-slate-600 text-sm leading-relaxed font-medium">
                                Craft a system prompt to solve this challenge. Your submission will be evaluated against <span className="text-indigo-600 font-bold">{challenge?.testCases?.length} hidden test cases</span>. Precision is key.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="form-control">
                            <label className="label py-2">
                                <span className="label-text font-bold text-slate-400 uppercase tracking-widest text-xs">Your Implementation</span>
                            </label>
                            <textarea
                                className="textarea bg-slate-50 border-slate-200 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 rounded-[2rem] min-h-[400px] text-lg font-mono leading-relaxed p-8 transition-all resize-none shadow-inner text-slate-800"
                                placeholder="Write your system prompt here..."
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                required
                            />
                        </div>
                        <div className="flex justify-end pt-4">
                            <button
                                type="submit"
                                className={`btn btn-primary bg-indigo-600 border-none hover:bg-indigo-700 btn-lg rounded-2xl px-12 h-16 shadow-lg shadow-indigo-200 hover:shadow-indigo-300 transition-all gap-3 text-lg font-bold text-white ${submitting ? 'loading' : ''}`}
                                disabled={submitting || !content.trim()}
                            >
                                {!submitting && <Send size={22} />}
                                {submitting ? 'Evaluating...' : 'Deploy Prompt'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default SubmitPrompt;
