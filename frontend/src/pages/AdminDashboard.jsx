import React, { useState } from 'react';
import api from '../api';
import { Plus, Trash, Database } from 'lucide-react';

const AdminDashboard = () => {
    const [step, setStep] = useState(1);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [testCases, setTestCases] = useState([{ input: '', expectedOutput: '', weight: 1.0 }]);
    const [loading, setLoading] = useState(false);

    const addTestCase = () => setTestCases([...testCases, { input: '', expectedOutput: '', weight: 1.0 }]);
    const removeTestCase = (index) => setTestCases(testCases.filter((_, i) => i !== index));
    const updateTestCase = (index, field, value) => {
        const newTestCases = [...testCases];
        newTestCases[index][field] = field === 'weight' ? parseFloat(value) : value;
        setTestCases(newTestCases);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/challenges', { title, description, testCases });
            alert('Challenge orchestrated successfully!');
            setTitle('');
            setDescription('');
            setTestCases([{ input: '', expectedOutput: '', weight: 1.0 }]);
            setStep(1);
        } catch {
            alert('Orchestration failed');
        } finally {
            setLoading(false);
        }
    };

    const renderStepIndicator = () => (
        <div className="flex justify-between items-center mb-16 relative w-full max-w-2xl mx-auto">
            <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-100 -z-10 rounded-full"></div>
            {[1, 2, 3].map((s) => (
                <div key={s} className="flex flex-col items-center gap-3 bg-slate-50 relative z-10 px-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg transition-all border-2 ${step >= s ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-200 scale-110' : 'bg-white border-slate-200 text-slate-400'
                        }`}>
                        {s}
                    </div>
                    <span className={`text-[10px] uppercase font-black tracking-[0.2em] ${step >= s ? 'text-indigo-600' : 'text-slate-400'}`}>
                        {s === 1 ? 'Archetype' : s === 2 ? 'Verification' : 'Deployment'}
                    </span>
                </div>
            ))}
        </div>
    );

    return (
        <div className="container mx-auto px-6 py-24 max-w-4xl animate-[fadeIn_0.4s_ease-out_forwards] bg-slate-50 min-h-screen">
            <div className="flex items-center gap-4 mb-12">
                <div className="p-3 bg-purple-100 rounded-2xl border border-purple-200">
                    <Database className="text-purple-600" size={32} />
                </div>
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Challenge <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">Orchestrator</span></h1>
                    <p className="text-slate-500 text-sm font-bold uppercase tracking-widest mt-1">Administrative Control Panel</p>
                </div>
            </div>

            {renderStepIndicator()}

            <div className="bg-white border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-2px_rgba(0,0,0,0.05)] rounded-[1.25rem] transition-all duration-200 hover:shadow-[0_10px_15px_-3px_rgba(0,0,0,0.05),0_4px_6px_-4px_rgba(0,0,0,0.05)] rounded-[2.5rem] border border-slate-100 shadow-2xl overflow-hidden min-h-[500px] flex flex-col bg-white">
                <div className="card-body p-10 lg:p-14 flex-grow">
                    <form onSubmit={handleSubmit} className="h-full flex flex-col">
                        {step === 1 && (
                            <div className="space-y-8 animate-fadeIn">
                                <div className="form-control">
                                    <label className="label py-2"><span className="label-text font-bold text-slate-400 uppercase tracking-widest text-xs">Challenge Title</span></label>
                                    <input
                                        type="text" className="input bg-slate-50 border-slate-200 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 rounded-2xl h-14 text-slate-800"
                                        placeholder="e.g. Logic Engine: Level 1"
                                        value={title} onChange={(e) => setTitle(e.target.value)} required
                                    />
                                </div>
                                <div className="form-control">
                                    <label className="label py-2"><span className="label-text font-bold text-slate-400 uppercase tracking-widest text-xs">Objective Description</span></label>
                                    <textarea
                                        className="textarea bg-slate-50 border-slate-200 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 rounded-2xl min-h-[200px] p-6 leading-relaxed text-slate-800"
                                        placeholder="Clearly define the technical requirements..."
                                        value={description} onChange={(e) => setDescription(e.target.value)} required
                                    />
                                </div>
                                <div className="flex justify-end pt-8">
                                    <button type="button" onClick={() => setStep(2)} className="btn btn-primary bg-indigo-600 border-none hover:bg-indigo-700 text-white px-12 h-14 rounded-xl text-lg font-bold shadow-lg shadow-indigo-200" disabled={!title || !description}>
                                        Configure Test Cases
                                    </button>
                                </div>
                            </div>
                        )}

                        {step === 2 && (
                            <div className="space-y-8 animate-fadeIn">
                                <div className="space-y-6">
                                    {testCases.map((tc, index) => (
                                        <div key={index} className="p-8 bg-slate-50 rounded-3xl relative border border-slate-100 transition-all hover:bg-slate-100 group shadow-sm">
                                            <button
                                                type="button" onClick={() => removeTestCase(index)}
                                                className="btn btn-circle btn-ghost btn-md absolute -right-4 -top-4 bg-red-100 text-red-600 hover:bg-red-200 border border-red-200 shadow-xl opacity-0 group-hover:opacity-100 transition-all font-bold"
                                                disabled={testCases.length === 1}
                                            >
                                                <Trash size={18} />
                                            </button>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                <div className="form-control">
                                                    <label className="label py-2"><span className="label-text text-xs uppercase font-bold text-slate-400 tracking-widest">Input Prompt</span></label>
                                                    <textarea
                                                        className="textarea bg-white border-slate-200 focus:border-indigo-400 rounded-xl text-sm leading-relaxed p-4 text-slate-700 shadow-inner min-h-[100px]"
                                                        value={tc.input} onChange={(e) => updateTestCase(index, 'input', e.target.value)} required
                                                    />
                                                </div>
                                                <div className="form-control">
                                                    <label className="label py-2"><span className="label-text text-xs uppercase font-bold text-slate-400 tracking-widest">Expected Token</span></label>
                                                    <textarea
                                                        className="textarea bg-white border-slate-200 focus:border-indigo-400 rounded-xl text-sm leading-relaxed p-4 text-slate-700 shadow-inner min-h-[100px]"
                                                        value={tc.expectedOutput} onChange={(e) => updateTestCase(index, 'expectedOutput', e.target.value)} required
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    <button
                                        type="button" onClick={addTestCase}
                                        className="btn btn-outline btn-block h-16 rounded-2xl border-2 border-dashed border-slate-300 text-slate-500 hover:bg-slate-50 hover:border-indigo-400 hover:text-indigo-600 font-bold"
                                    >
                                        <Plus size={20} className="mr-2" /> Add Validation Case
                                    </button>
                                </div>
                                <div className="flex justify-between pt-8">
                                    <button type="button" onClick={() => setStep(1)} className="btn btn-ghost text-slate-500 hover:bg-slate-100 font-bold">Back</button>
                                    <button type="button" onClick={() => setStep(3)} className="btn btn-primary bg-indigo-600 border-none hover:bg-indigo-700 text-white px-12 h-14 rounded-xl font-bold shadow-lg shadow-indigo-200">Review Deployment</button>
                                </div>
                            </div>
                        )}

                        {step === 3 && (
                            <div className="space-y-10 animate-fadeIn text-center py-10">
                                <div className="max-w-md mx-auto space-y-4">
                                    <h3 className="text-2xl font-extrabold text-slate-900">Ready for Deployment</h3>
                                    <p className="text-slate-500 font-medium leading-relaxed">
                                        The challenge <span className="text-indigo-600 font-bold">{title}</span> will be launched with <span className="text-indigo-600 font-bold">{testCases.length}</span> verification scenarios.
                                    </p>
                                </div>

                                <div className="bg-indigo-50 border border-indigo-100 p-8 rounded-[2rem] max-w-lg mx-auto shadow-sm">
                                    <div className="flex justify-around items-center">
                                        <div className="text-center">
                                            <p className="text-[10px] uppercase tracking-widest text-indigo-400 font-bold mb-1">Target</p>
                                            <p className="font-bold text-indigo-900">Production</p>
                                        </div>
                                        <div className="w-px h-10 bg-indigo-200"></div>
                                        <div className="text-center">
                                            <p className="text-[10px] uppercase tracking-widest text-indigo-400 font-bold mb-1">Status</p>
                                            <p className="font-bold text-emerald-600 italic">Validated</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-between pt-12">
                                    <button type="button" onClick={() => setStep(2)} className="btn btn-ghost text-slate-500 hover:bg-slate-100 font-bold">Back</button>
                                    <button type="submit" className={`btn btn-primary bg-indigo-600 border-none hover:bg-indigo-700 text-white px-16 h-16 rounded-2xl text-lg font-bold shadow-xl shadow-indigo-200 ${loading ? 'loading' : ''}`} disabled={loading}>
                                        Confirm & Defer to GPU
                                    </button>
                                </div>
                            </div>
                        )}
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
