import React, { useEffect, useState } from 'react';
import api from '../api';
import { Trophy, Medal, ChevronRight } from 'lucide-react';

const Leaderboard = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const { data } = await api.get('/leaderboard');
                setData(data);
            } catch (error) {
                console.error('Error:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchLeaderboard();
    }, []);

    if (loading) return <div className="flex justify-center p-24"><span className="loading loading-ring loading-lg text-primary scale-150"></span></div>;

    return (
        <div className="container mx-auto px-6 py-24 max-w-5xl animate-[fadeIn_0.4s_ease-out_forwards]">
            <div className="flex items-center gap-6 mb-16 px-4">
                <div className="p-4 bg-primary/10 rounded-[2rem] border border-primary/20 shadow-2xl shadow-primary/10">
                    <Trophy className="text-primary animate-bounce" size={40} />
                </div>
                <div>
                    <h1 className="text-5xl font-black tracking-tight italic bg-[linear-gradient(135deg,#4f46e5_0%,#9333ea_100%)] bg-clip-text text-transparent">Pinnacle Rankings</h1>
                    <p className="text-base-content/40 text-sm font-bold uppercase tracking-[0.3em] mt-2">Elite Prompt Engineering Index</p>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
                {data.map((entry, index) => (
                    <div
                        key={index}
                        className={`group glass-card flex items-center gap-8 p-8 rounded-[2.5rem] border border-white/5 transition-all hover:scale-[1.01] hover:bg-white/[0.07] relative overflow-hidden ${index === 0 ? 'bg-primary/5 border-primary/20 shadow-2xl shadow-primary/10' :
                            index === 1 ? 'bg-secondary/5 border-secondary/20' :
                                index === 2 ? 'bg-info/5 border-info/20' : ''
                            }`}
                    >
                        {index < 3 && (
                            <div className={`absolute -right-12 -top-12 w-48 h-48 blur-[80px] opacity-20 rounded-full ${index === 0 ? 'bg-primary' : index === 1 ? 'bg-secondary' : 'bg-info'
                                }`}></div>
                        )}

                        <div className="flex-none w-16 text-center relative">
                            <span className={`text-4xl font-black italic opacity-20 ${index < 3 ? 'bg-[linear-gradient(135deg,#4f46e5_0%,#9333ea_100%)] bg-clip-text text-transparent opacity-100' : ''}`}>
                                #{index + 1}
                            </span>
                        </div>

                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 mb-1">
                                <h3 className="font-bold text-xl tracking-tight truncate">{entry.username}</h3>
                                {index === 0 && <Medal className="text-primary" size={20} />}
                                {index === 1 && <Medal className="text-secondary" size={20} />}
                                {index === 2 && <Medal className="text-info" size={20} />}
                            </div>
                            <div className="text-xs font-bold uppercase tracking-widest opacity-30 flex items-center gap-2">
                                <div className="w-1 h-1 bg-white/20 rounded-full"></div>
                                {entry.challenge}
                            </div>
                        </div>

                        <div className="flex items-center gap-10">
                            <div className="hidden md:grid grid-cols-3 gap-6 pr-10 border-r border-white/5">
                                <div className="text-center">
                                    <p className="text-sm font-black text-primary">{entry.accuracy.toFixed(0)}%</p>
                                    <p className="text-[9px] font-bold opacity-30 uppercase tracking-widest">Accuracy</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-sm font-black text-secondary">{entry.format.toFixed(0)}%</p>
                                    <p className="text-[9px] font-bold opacity-30 uppercase tracking-widest">Format</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-sm font-black text-info">{entry.consistency.toFixed(0)}%</p>
                                    <p className="text-[9px] font-bold opacity-30 uppercase tracking-widest">Logic</p>
                                </div>
                            </div>

                            <div className="text-right">
                                <div className="text-3xl font-black tracking-tighter bg-[linear-gradient(135deg,#4f46e5_0%,#9333ea_100%)] bg-clip-text text-transparent">
                                    {entry.score.toFixed(1)}<span className="text-xs opacity-50 ml-1">%</span>
                                </div>
                                <div className="text-[9px] font-black uppercase tracking-[0.2em] opacity-30 mt-1">Weighted Integrity</div>
                            </div>
                        </div>
                    </div>
                ))}

                {data.length === 0 && (
                    <div className="glass-card p-24 rounded-[3rem] border border-white/5 text-center flex flex-col items-center justify-center opacity-40">
                        <Trophy size={64} className="mb-6 opacity-20" />
                        <h3 className="text-xl font-bold italic tracking-widest">Arena Empty</h3>
                        <p className="text-sm mt-2 uppercase tracking-widest opacity-60">Be the first to claim the throne</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Leaderboard;
