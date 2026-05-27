import React, { useEffect, useState } from 'react';
import { useTasks } from '../context/TaskContext';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, ShieldAlert, Cpu, RefreshCw, Layers, Clock, Link as LinkIcon, Database, CheckCircle2 } from 'lucide-react';

const BlockchainView = () => {
    const { ledger, verificationStatus, isVerifying, fetchLedger, verifyLedger } = useTasks();
    const { user } = useAuth();
    const [activeVerification, setActiveVerification] = useState(null);

    useEffect(() => {
        fetchLedger();
    }, [fetchLedger]);

    const handleVerify = async () => {
        const res = await verifyLedger();
        setActiveVerification(res);
    };

    const formatDate = (epochMs) => {
        return new Date(epochMs).toLocaleString();
    };

    const getActionColor = (action) => {
        switch (action) {
            case 'TASK_CREATED':
                return 'bg-brand-success/10 text-brand-success border-brand-success/20';
            case 'STATUS_CHANGED':
                return 'bg-brand-sapphire/10 text-brand-sapphire border-brand-sapphire/20';
            case 'TASK_UPDATED':
                return 'bg-brand-warning/10 text-brand-warning border-brand-warning/20';
            case 'TASK_DELETED':
                return 'bg-brand-danger/10 text-brand-danger border-brand-danger/20';
            default:
                return 'bg-slate-700/10 text-slate-400 border-slate-700/20';
        }
    };

    const formatDetails = (detailsStr) => {
        try {
            const data = JSON.parse(detailsStr);
            if (data.deleted) {
                return 'Task purged from active records.';
            }
            if (data.oldStatus && data.status) {
                return `Status advanced: ${data.oldStatus} ➔ ${data.status}`;
            }
            let info = [];
            if (data.priority) info.push(`Priority: ${data.priority}`);
            if (data.estimatedEffort) info.push(`Estimated Effort: ${data.estimatedEffort}`);
            return info.length > 0 ? info.join(' | ') : 'Task modifications logged.';
        } catch (e) {
            return detailsStr;
        }
    };

    // Calculate dynamic stats
    const totalTransactions = ledger.length;
    const genesisBlock = ledger.find(b => b.blockIndex === 0);

    return (
        <div className="space-y-8">
            {/* Header section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-slate-400">
                        Cryptographic Audit Ledger
                    </h1>
                    <p className="text-slate-400 mt-1">
                        Immutability verification and historical transaction ledger.
                    </p>
                </div>
                <button
                    onClick={handleVerify}
                    disabled={isVerifying}
                    className="inline-flex items-center gap-2 py-2.5 px-5 rounded-xl bg-gradient-to-r from-brand-indigo to-brand-violet hover:from-brand-indigo hover:to-brand-indigo text-white font-bold transition-all shadow-lg active:scale-95 disabled:opacity-50"
                >
                    {isVerifying ? (
                        <>
                            <RefreshCw className="h-5 w-5 animate-spin" />
                            Auditing Ledger...
                        </>
                    ) : (
                        <>
                            <ShieldCheck className="h-5 w-5" />
                            Run Cryptographic Audit
                        </>
                    )}
                </button>
            </div>

            {/* Audit Status Card */}
            {(activeVerification || verificationStatus) && (
                <div className={`p-6 rounded-2xl border backdrop-blur-glass transition-all duration-500 ${
                    (activeVerification?.isValid ?? verificationStatus?.isValid)
                        ? 'bg-brand-success/5 border-brand-success/25'
                        : 'bg-brand-danger/5 border-brand-danger/25'
                }`}>
                    <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-xl ${
                            (activeVerification?.isValid ?? verificationStatus?.isValid)
                                ? 'bg-brand-success/10 text-brand-success'
                                : 'bg-brand-danger/10 text-brand-danger'
                        }`}>
                            {(activeVerification?.isValid ?? verificationStatus?.isValid) ? (
                                <ShieldCheck className="h-8 w-8 animate-pulse" />
                            ) : (
                                <ShieldAlert className="h-8 w-8 animate-bounce" />
                            )}
                        </div>
                        <div>
                            <h3 className="text-lg font-bold">
                                {(activeVerification?.isValid ?? verificationStatus?.isValid)
                                    ? 'System Integrity Secure'
                                    : 'Ledger Audit Fail!'}
                            </h3>
                            <p className="text-slate-300 mt-1 text-sm">
                                {activeVerification?.message || verificationStatus?.message}
                            </p>
                            <div className="flex items-center gap-4 mt-3 text-xs text-slate-400">
                                <span>Checked at: {new Date().toLocaleTimeString()}</span>
                                <span>•</span>
                                <span>Total Blocks Verified: {activeVerification?.totalBlocks || verificationStatus?.totalBlocks || totalTransactions}</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Ledger Stats Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="glass-card p-5 flex items-center gap-4">
                    <div className="p-3 bg-brand-indigo/10 text-brand-indigo rounded-xl">
                        <Layers className="h-6 w-6" />
                    </div>
                    <div>
                        <div className="text-slate-400 text-xs font-bold uppercase tracking-wider">Total Blocks</div>
                        <div className="text-2xl font-black mt-0.5">{totalTransactions}</div>
                    </div>
                </div>

                <div className="glass-card p-5 flex items-center gap-4">
                    <div className="p-3 bg-brand-success/10 text-brand-success rounded-xl">
                        <Database className="h-6 w-6" />
                    </div>
                    <div>
                        <div className="text-slate-400 text-xs font-bold uppercase tracking-wider">Genesis Block</div>
                        <div className="text-sm font-semibold mt-1 text-slate-300 truncate max-w-[150px]">
                            {genesisBlock ? `${genesisBlock.hash.substring(0, 10)}...` : 'Not initialized'}
                        </div>
                    </div>
                </div>

                <div className="glass-card p-5 flex items-center gap-4">
                    <div className="p-3 bg-brand-sapphire/10 text-brand-sapphire rounded-xl">
                        <Cpu className="h-6 w-6" />
                    </div>
                    <div>
                        <div className="text-slate-400 text-xs font-bold uppercase tracking-wider">Consensus Model</div>
                        <div className="text-sm font-bold mt-1 text-brand-indigo">Local SHA-256 Ledger</div>
                    </div>
                </div>
            </div>

            {/* Timeline */}
            <div className="glass-panel p-6 md:p-8">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <Layers className="h-5 w-5 text-brand-indigo" />
                    Blockchain Transaction Log
                </h3>

                {totalTransactions === 0 ? (
                    <div className="text-center py-12 text-slate-500">
                        <Database className="h-12 w-12 mx-auto mb-3 opacity-20" />
                        <p className="font-semibold text-lg">No blocks logged yet</p>
                        <p className="text-sm mt-1">Transactions will appear here once tasks are mutated.</p>
                    </div>
                ) : (
                    <div className="relative pl-6 md:pl-8 border-l border-slate-800 space-y-8">
                        {ledger.map((block, index) => (
                            <div key={block.id} className="relative group">
                                {/* Dot on timeline */}
                                <div className="absolute -left-[31px] md:-left-[39px] top-1.5 p-1 bg-dark-bg rounded-full border border-slate-700 group-hover:border-brand-indigo transition-all">
                                    <div className="h-2 w-2 rounded-full bg-brand-indigo"></div>
                                </div>

                                <div className="glass-card p-5 hover:bg-slate-800/40 hover:border-white/10 relative">
                                    {/* Top Row: Index, Action, Date */}
                                    <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                                        <div className="flex items-center gap-3">
                                            <span className="text-xs font-black bg-slate-950/60 text-slate-400 border border-white/5 py-1 px-2.5 rounded-md font-mono">
                                                BLOCK #{block.blockIndex}
                                            </span>
                                            <span className={`text-xs font-bold uppercase py-0.5 px-2.5 border rounded-full ${getActionColor(block.action)}`}>
                                                {block.action.replace('_', ' ')}
                                            </span>
                                        </div>
                                        <span className="flex items-center gap-1.5 text-xs text-slate-400">
                                            <Clock className="h-3.5 w-3.5 text-slate-500" />
                                            {formatDate(block.timestamp)}
                                        </span>
                                    </div>

                                    {/* Middle: Title, Details */}
                                    <div className="space-y-1.5 mb-4">
                                        <h4 className="text-lg font-bold text-slate-200">
                                            {block.taskTitle}
                                        </h4>
                                        <p className="text-slate-400 text-sm font-medium">
                                            {formatDetails(block.details)}
                                        </p>
                                    </div>

                                    {/* Bottom: Hashes */}
                                    <div className="pt-3 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono text-slate-500">
                                        <div className="flex items-center gap-1.5">
                                            <LinkIcon className="h-3.5 w-3.5 shrink-0 text-slate-600" />
                                            <span className="font-bold text-slate-400 uppercase">Previous Hash:</span>
                                            <span className="truncate hover:text-slate-300" title={block.previousHash}>
                                                {block.previousHash.substring(0, 16)}...
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-brand-success/60" />
                                            <span className="font-bold text-slate-400 uppercase">Block Hash:</span>
                                            <span className="truncate text-slate-300 font-bold" title={block.hash}>
                                                {block.hash.substring(0, 16)}...
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default BlockchainView;
