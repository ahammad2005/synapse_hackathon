import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';
import { LogOut, User, Trophy, LayoutDashboard } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuthStore();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="navbar bg-white border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-2px_rgba(0,0,0,0.05)] rounded-[1.25rem] transition-all duration-200 hover:shadow-[0_10px_15px_-3px_rgba(0,0,0,0.05),0_4px_6px_-4px_rgba(0,0,0,0.05)] fixed top-4 left-4 right-4 z-[100] w-[calc(100%-2rem)] mx-auto px-6 py-2 transition-all duration-300">
            <div className="flex-1">
                <Link to="/" className="btn btn-ghost normal-case text-2xl font-bold p-0 hover:bg-transparent tracking-tight">
                    <span className="bg-[linear-gradient(135deg,#4f46e5_0%,#9333ea_100%)] bg-clip-text text-transparent">Synapse Eval</span>
                </Link>
            </div>
            <div className="flex-none gap-2">
                {user ? (
                    <div className="flex items-center gap-2">
                        <Link to="/" className="btn btn-ghost btn-md rounded-xl gap-2 hover:bg-slate-100 transition-all text-slate-600 font-semibold">
                            <LayoutDashboard size={18} className="text-primary" />
                            <span className="hidden sm:inline">Dashboard</span>
                        </Link>
                        <Link to="/leaderboard" className="btn btn-ghost btn-md rounded-xl gap-2 hover:bg-slate-100 transition-all text-slate-600 font-semibold">
                            <Trophy size={18} className="text-amber-500" />
                            <span className="hidden sm:inline">Leaderboard</span>
                        </Link>
                        {user.role === 'ADMIN' && (
                            <Link to="/admin" className="btn btn-ghost btn-md rounded-xl text-primary hover:bg-indigo-50 font-bold">
                                Admin
                            </Link>
                        )}
                        <div className="dropdown dropdown-end ml-4">
                            <label tabIndex={0} className="btn btn-ghost btn-circle avatar hover:scale-105 transition-transform p-0 ring-2 ring-transparent hover:ring-indigo-100">
                                <div className="w-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-md">
                                    {user.username[0].toUpperCase()}
                                </div>
                            </label>
                            <ul tabIndex={0} className="mt-4 z-[100] p-4 shadow-2xl menu menu-sm dropdown-content bg-white rounded-[1.25rem] w-64 border border-slate-100">
                                <li className="px-4 py-3 mb-2 rounded-xl bg-slate-50">
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Account</span>
                                    <span className="font-extrabold text-base text-slate-800 truncate">{user.username}</span>
                                    <span className="badge badge-sm badge-primary badge-outline mt-1 font-bold">{user.role}</span>
                                </li>
                                <div className="divider my-0"></div>
                                <li>
                                    <button onClick={handleLogout} className="text-red-500 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all font-bold py-3 mt-2">
                                        <LogOut size={16} /> Sign out
                                    </button>
                                </li>
                            </ul>
                        </div>
                    </div>
                ) : (
                    <div className="flex gap-3">
                        <Link to="/login" className="btn btn-ghost btn-sm rounded-xl text-slate-600 font-bold hover:bg-slate-100">Login</Link>
                        <Link to="/register" className="btn btn-primary btn-sm rounded-xl px-6 font-bold shadow-md shadow-indigo-200">Get Started</Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Navbar;
