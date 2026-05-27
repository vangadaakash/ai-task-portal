import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { LogIn, UserPlus, Key, User, Mail, ShieldAlert, Sparkles } from 'lucide-react';

const AuthView = () => {
    const { login, register, error: authError } = useAuth();
    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMsg('');
        
        if (!username || (!isLogin && !email) || !password) {
            setError('Please fill in all required fields.');
            return;
        }

        if (password.length < 6) {
            setError('Password must be at least 6 characters long.');
            return;
        }

        setLoading(true);

        if (isLogin) {
            const res = await login(username, password);
            if (!res.success) {
                setError(res.message || 'Login failed.');
            }
        } else {
            const res = await register(username, email, password);
            if (res.success) {
                setSuccessMsg('Account created successfully! Please log in.');
                setIsLogin(true);
                setEmail('');
                setPassword('');
            } else {
                setError(res.message || 'Registration failed.');
            }
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 relative">
            {/* Ambient Background Glows */}
            <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-brand-indigo/10 rounded-full blur-3xl -z-10 animate-pulse-slow"></div>
            <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-brand-violet/10 rounded-full blur-3xl -z-10 animate-pulse-slow"></div>

            <div className="w-full max-w-lg glass-panel p-8 md:p-10 relative overflow-hidden">
                {/* Visual Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex p-3 bg-brand-indigo/10 rounded-2xl mb-4 border border-brand-indigo/25">
                        <Sparkles className="h-8 w-8 text-brand-indigo animate-pulse" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                        AuraTask
                    </h1>
                    <p className="text-slate-400 mt-2 font-medium">
                        AI-Powered Task Portal & Verifiable Ledger
                    </p>
                </div>

                {/* Tab Switcher */}
                <div className="flex bg-slate-950/50 p-1.5 rounded-xl border border-white/5 mb-8">
                    <button
                        onClick={() => { setIsLogin(true); setError(''); setSuccessMsg(''); }}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg font-semibold text-sm transition-all duration-300 ${
                            isLogin ? 'bg-brand-indigo text-white shadow-lg' : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        <LogIn className="h-4 w-4" />
                        Sign In
                    </button>
                    <button
                        onClick={() => { setIsLogin(false); setError(''); setSuccessMsg(''); }}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg font-semibold text-sm transition-all duration-300 ${
                            !isLogin ? 'bg-brand-indigo text-white shadow-lg' : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        <UserPlus className="h-4 w-4" />
                        Register
                    </button>
                </div>

                {/* Alerts */}
                {error && (
                    <div className="flex items-start gap-3 p-4 bg-brand-danger/10 border border-brand-danger/20 rounded-xl mb-6 text-brand-danger text-sm font-medium">
                        <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" />
                        <span>{error}</span>
                    </div>
                )}
                {successMsg && (
                    <div className="flex items-start gap-3 p-4 bg-brand-success/10 border border-brand-success/20 rounded-xl mb-6 text-brand-success text-sm font-medium">
                        <Sparkles className="h-5 w-5 shrink-0 mt-0.5" />
                        <span>{successMsg}</span>
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Username */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                            <User className="h-3.5 w-3.5 text-brand-indigo" />
                            Username
                        </label>
                        <input
                            type="text"
                            required
                            placeholder="Enter username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="glass-input"
                        />
                    </div>

                    {/* Email (only on Register) */}
                    {!isLogin && (
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                                <Mail className="h-3.5 w-3.5 text-brand-indigo" />
                                Email Address
                            </label>
                            <input
                                type="email"
                                required
                                placeholder="Enter email address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="glass-input"
                            />
                        </div>
                    )}

                    {/* Password */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                            <Key className="h-3.5 w-3.5 text-brand-indigo" />
                            Password
                        </label>
                        <input
                            type="password"
                            required
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="glass-input"
                        />
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-brand-indigo to-brand-violet hover:from-brand-indigo hover:to-brand-indigo text-white font-bold transition-all shadow-lg shadow-brand-indigo/25 hover:shadow-brand-indigo/35 active:scale-[0.98] disabled:opacity-50 disabled:scale-100 mt-8"
                    >
                        {loading ? (
                            <span className="flex items-center gap-2">
                                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Authenticating...
                            </span>
                        ) : (
                            <>
                                {isLogin ? 'Sign In to Portal' : 'Create Account'}
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AuthView;
