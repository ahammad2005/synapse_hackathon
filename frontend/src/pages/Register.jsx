import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';

const Register = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('USER');
    const { register, error, loading } = useAuthStore();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        const success = await register(username, password, role);
        if (success) navigate('/');
    };

    return (
        <div className="flex items-center justify-center min-h-screen animate-[fadeIn_0.4s_ease-out_forwards] px-6 bg-slate-50">
            <div className="bg-white border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-2px_rgba(0,0,0,0.05)] rounded-[1.25rem] transition-all duration-200 hover:shadow-[0_10px_15px_-3px_rgba(0,0,0,0.05),0_4px_6px_-4px_rgba(0,0,0,0.05)] w-full max-w-lg p-10 rounded-[2.5rem] relative overflow-hidden bg-white shadow-2xl">
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-teal-400 to-indigo-500"></div>
                <div className="text-center mb-10">
                    <h2 className="text-4xl font-extrabold mb-3 text-slate-900 tracking-tight">Join <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-500 to-indigo-500">Synapse</span></h2>
                    <p className="text-slate-500 font-medium">Start your elite prompt engineering journey</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="form-control">
                            <label className="label py-2">
                                <span className="label-text font-bold text-slate-400 uppercase tracking-widest text-xs">Username</span>
                            </label>
                            <input
                                type="text"
                                placeholder="Choose a username"
                                className="input bg-slate-50 border-slate-200 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 rounded-2xl h-14 transition-all text-slate-800"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-control">
                            <label className="label py-2">
                                <span className="label-text font-bold text-slate-400 uppercase tracking-widest text-xs">Role</span>
                            </label>
                            <select
                                className="select bg-slate-50 border-slate-200 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 rounded-2xl h-14 transition-all text-slate-800 font-semibold"
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                            >
                                <option value="USER">User</option>
                                <option value="ADMIN">Admin</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-control">
                        <label className="label py-2">
                            <span className="label-text font-bold text-slate-400 uppercase tracking-widest text-xs">Password</span>
                        </label>
                        <input
                            type="password"
                            placeholder="••••••••"
                            className="input bg-slate-50 border-slate-200 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 rounded-2xl h-14 transition-all text-slate-800"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    {error && (
                        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-red-600 text-sm font-bold animate-shake">
                            {error}
                        </div>
                    )}

                    <button
                        className={`btn btn-secondary bg-indigo-500 border-none hover:bg-indigo-600 w-full h-14 rounded-2xl text-lg font-bold shadow-lg shadow-indigo-200 hover:shadow-indigo-300 transition-all text-white ${loading ? 'loading' : ''}`}
                        disabled={loading}
                    >
                        Create Account
                    </button>
                </form>

                <p className="mt-10 text-center text-sm font-bold text-slate-500">
                    Already a member? <Link to="/login" className="text-indigo-500 hover:text-indigo-600 hover:underline underline-offset-4">Sign in here</Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
