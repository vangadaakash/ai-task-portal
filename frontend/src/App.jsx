import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { TaskProvider } from './context/TaskContext';
import AuthView from './views/AuthView';
import DashboardView from './views/DashboardView';
import BlockchainView from './views/BlockchainView';
import { Layers, ClipboardList, LogOut, User, Sparkles } from 'lucide-react';

const AppContent = () => {
    const { user, token, loading, logout } = useAuth();
    const [activeTab, setActiveTab] = useState('dashboard'); // dashboard or blockchain

    if (loading) {
        return (
            <div className="min-h-screen bg-dark-bg flex items-center justify-center">
                <div className="text-center space-y-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-indigo mx-auto"></div>
                    <p className="text-slate-400 font-semibold">Decrypted secure authentication session...</p>
                </div>
            </div>
        );
    }

    if (!token || !user) {
        return <AuthView />;
    }

    return (
        <div className="min-h-screen flex flex-col">
            {/* Header / Navbar */}
            <header className="sticky top-0 z-40 bg-slate-900/60 backdrop-blur-md border-b border-white/5">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    
                    {/* Logo */}
                    <div className="flex items-center gap-2">
                        <div className="p-2 bg-brand-indigo/10 rounded-xl border border-brand-indigo/20">
                            <Sparkles className="h-5 w-5 text-brand-indigo animate-pulse" />
                        </div>
                        <span className="font-display font-extrabold text-xl bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
                            AuraTask
                        </span>
                    </div>

                    {/* Navigation tabs */}
                    <nav className="hidden sm:flex items-center bg-slate-950/40 border border-white/5 p-1 rounded-xl">
                        <button
                            onClick={() => setActiveTab('dashboard')}
                            className={`flex items-center gap-2 py-1.5 px-4 rounded-lg font-bold text-xs tracking-wide uppercase transition-all duration-300 ${
                                activeTab === 'dashboard'
                                    ? 'bg-slate-800 text-white shadow-md'
                                    : 'text-slate-400 hover:text-slate-200'
                            }`}
                        >
                            <ClipboardList className="h-4 w-4 text-brand-indigo" />
                            Work Board
                        </button>
                        <button
                            onClick={() => setActiveTab('blockchain')}
                            className={`flex items-center gap-2 py-1.5 px-4 rounded-lg font-bold text-xs tracking-wide uppercase transition-all duration-300 ${
                                activeTab === 'blockchain'
                                    ? 'bg-slate-800 text-white shadow-md'
                                    : 'text-slate-400 hover:text-slate-200'
                            }`}
                        >
                            <Layers className="h-4 w-4 text-brand-indigo" />
                            Verifiable Ledger
                        </button>
                    </nav>

                    {/* User profile / Log out */}
                    <div className="flex items-center gap-4">
                        <div className="hidden md:flex items-center gap-2 bg-slate-950/30 py-1.5 px-3 rounded-lg border border-white/5">
                            <User className="h-4 w-4 text-slate-500" />
                            <span className="text-xs font-bold text-slate-300">{user.username}</span>
                        </div>
                        <button
                            onClick={logout}
                            title="Sign out of portal"
                            className="p-2 text-slate-400 hover:text-brand-danger hover:bg-brand-danger/5 rounded-xl border border-transparent hover:border-brand-danger/10 transition-all active:scale-95"
                        >
                            <LogOut className="h-4.5 w-4.5" />
                        </button>
                    </div>

                </div>
            </header>

            {/* Mobile Tab bar */}
            <div className="sm:hidden fixed bottom-4 left-4 right-4 z-40 bg-slate-900/90 border border-white/10 p-1.5 rounded-2xl backdrop-blur-md shadow-2xl flex">
                <button
                    onClick={() => setActiveTab('dashboard')}
                    className={`flex-1 flex flex-col items-center justify-center py-2 px-1 rounded-xl transition-all ${
                        activeTab === 'dashboard' ? 'bg-brand-indigo text-white shadow-lg' : 'text-slate-400'
                    }`}
                >
                    <ClipboardList className="h-5 w-5" />
                    <span className="text-[10px] font-bold mt-1 uppercase tracking-wider">Board</span>
                </button>
                <button
                    onClick={() => setActiveTab('blockchain')}
                    className={`flex-1 flex flex-col items-center justify-center py-2 px-1 rounded-xl transition-all ${
                        activeTab === 'blockchain' ? 'bg-brand-indigo text-white shadow-lg' : 'text-slate-400'
                    }`}
                >
                    <Layers className="h-5 w-5" />
                    <span className="text-[10px] font-bold mt-1 uppercase tracking-wider">Ledger</span>
                </button>
            </div>

            {/* Main Content Area */}
            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 sm:pb-8">
                {activeTab === 'dashboard' ? (
                    <DashboardView onViewLedger={() => setActiveTab('blockchain')} />
                ) : (
                    <BlockchainView />
                )}
            </main>
        </div>
    );
};

function App() {
    return (
        <AuthProvider>
            <TaskProvider>
                <AppContent />
            </TaskProvider>
        </AuthProvider>
    );
}

export default App;
