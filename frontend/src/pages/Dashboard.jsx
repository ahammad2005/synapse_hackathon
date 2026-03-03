import React, { useEffect, useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import { PlayCircle, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { ChevronRight } from "lucide-react";

const Dashboard = () => {
    const [challenges, setChallenges] = useState([]);
    const [userPrompts, setUserPrompts] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [challengesRes, promptsRes] = await Promise.all([
                    api.get('/challenges'),
                    api.get('/prompts/user')
                ]);
                setChallenges(challengesRes.data);
                setUserPrompts(promptsRes.data);
            } catch (error) {
                console.error('Error fetching data:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const getStatusBadge = (status) => {
        switch (status) {
            case 'PENDING': return <div className="badge badge-warning gap-1 bg-amber-100 text-amber-800 border-none font-bold"><Clock size={14} /> Pending</div>;
            case 'PROCESSING': return <div className="badge badge-info gap-1 bg-blue-100 text-blue-800 border-none font-bold"><Clock size={14} /> Processing</div>;
            case 'COMPLETED': return <div className="badge badge-success gap-1 bg-emerald-100 text-emerald-800 border-none font-bold"><CheckCircle2 size={14} /> Completed</div>;
            case 'FAILED': return <div className="badge badge-error gap-1 bg-red-100 text-red-800 border-none font-bold"><XCircle size={14} /> Failed</div>;
            default: return null;
        }
    };

    if (loading) return <div className="flex justify-center p-24"><span className="loading loading-spinner loading-lg text-primary"></span></div>;

    return (
        <div className="container mx-auto px-6 py-24 animate-[fadeIn_0.4s_ease-out_forwards] max-w-7xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl mb-3 text-slate-900">
                        Active <span className="bg-[linear-gradient(135deg,#4f46e5_0%,#9333ea_100%)] bg-clip-text text-transparent">Challenges</span>
                    </h1>
                    <p className="text-slate-500 text-lg max-w-2xl font-medium">
                        Test your prompt engineering skills against our curated datasets.
                        Collect scores and climb the leaderboard.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-24">
                {challenges.map((challenge, index) => (
                    <div
                        key={challenge.id}
                        className="bg-white border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-2px_rgba(0,0,0,0.05)] rounded-[1.25rem] transition-all duration-200 hover:shadow-[0_10px_15px_-3px_rgba(0,0,0,0.05),0_4px_6px_-4px_rgba(0,0,0,0.05)] group hover:-translate-y-1 transition-all duration-300 overflow-hidden relative bg-white"
                        style={{ animationDelay: `${index * 100}ms` }}
                    >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-indigo-100 transition-all"></div>
                        <div className="card-body p-8 relative z-10">
                            <h2 className="card-title text-2xl font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">
                                {challenge.title}
                            </h2>
                            <p className="text-slate-500 leading-relaxed min-h-[3rem] mt-2 font-medium">
                                {challenge.description}
                            </p>
                            <div className="card-actions justify-end mt-8">
                                <button
                                    className="btn btn-primary rounded-xl px-8 shadow-md shadow-indigo-200 hover:shadow-indigo-300 transition-all gap-2 text-white font-bold"
                                    onClick={() => navigate(`/challenge/${challenge.id}`)}
                                >
                                    <PlayCircle size={20} /> Solve Now
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mb-8">
                <h2 className="text-2xl font-extrabold mb-2 flex items-center gap-3 text-slate-800 tracking-tight">
                    <Clock className="text-indigo-500" /> My <span className="text-indigo-500">Submissions</span>
                </h2>
                <div className="h-1 w-16 bg-indigo-100 rounded-full"></div>
            </div>

            <div className="bg-white border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-2px_rgba(0,0,0,0.05)] rounded-[1.25rem] transition-all duration-200 hover:shadow-[0_10px_15px_-3px_rgba(0,0,0,0.05),0_4px_6px_-4px_rgba(0,0,0,0.05)] overflow-hidden bg-white">
                <div className="overflow-x-auto">
                    <table className="table table-lg">
                        <thead className="bg-slate-50">
                            <tr className="border-b border-slate-200">
                                <th className="text-xs uppercase tracking-wider font-bold text-slate-500 py-6">Challenge</th>
                                <th className="text-xs uppercase tracking-wider font-bold text-slate-500 py-6">Status</th>
                                <th className="text-xs uppercase tracking-wider font-bold text-slate-500 py-6">Score</th>
                                <th className="text-xs uppercase tracking-wider font-bold text-slate-500 py-6">Date</th>
                                <th className="text-xs uppercase tracking-wider font-bold text-slate-500 py-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {userPrompts.map(prompt => (
                                <tr key={prompt.id} className="hover:bg-slate-50 transition-colors group">
                                    <td className="font-bold text-slate-800 text-lg py-6">{prompt.challenge.title}</td>
                                    <td>{getStatusBadge(prompt.status)}</td>
                                    <td>
                                        {prompt.score ? (
                                            <div className="flex items-center gap-2">
                                                <div className="radial-progress text-indigo-500 text-[10px] font-bold bg-indigo-50" style={{ "--value": prompt.score.finalWeighted, "--size": "2.5rem", "--thickness": "3px" }} role="progressbar">
                                                    {prompt.score.finalWeighted.toFixed(0)}%
                                                </div>
                                                <span className="font-black text-xl text-slate-800">{prompt.score.finalWeighted.toFixed(1)}%</span>
                                            </div>
                                        ) : (
                                            <span className="text-slate-400 font-medium italic">Pending...</span>
                                        )}
                                    </td>
                                    <td className="text-slate-500 font-medium">{new Date(prompt.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                                    <td className="text-right">
                                        <button
                                            onClick={() => navigate(`/prompt/${prompt.id}`)}
                                            className="btn btn-ghost btn-sm rounded-lg hover:bg-indigo-50 hover:text-indigo-600 transition-all font-bold text-slate-500"
                                        >
                                            Details <ChevronRight size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {userPrompts.length === 0 && (
                    <div className="p-20 text-center bg-slate-50/50">
                        <div className="bg-indigo-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Clock size={32} className="text-indigo-300" />
                        </div>
                        <p className="text-xl font-bold text-slate-700">No submissions found.</p>
                        <p className="text-slate-500 font-medium mt-2">Start with an available challenge above!</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
