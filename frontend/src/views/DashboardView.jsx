import React, { useEffect, useState } from 'react';
import { useTasks } from '../context/TaskContext';
import { useAuth } from '../context/AuthContext';
import { 
    Plus, Wand2, Calendar, ClipboardList, CheckSquare, 
    Clock, AlertCircle, Edit3, Trash2, ArrowRight, X, 
    Layers, LogOut, CheckCircle2, TrendingUp, Sparkles, RefreshCw 
} from 'lucide-react';

const DashboardView = ({ onViewLedger }) => {
    const { 
        tasks, isLoading, aiGenerating, fetchTasks, 
        createTask, updateTask, deleteTask, generateAiTaskDetails 
    } = useTasks();
    const { user, logout } = useAuth();
    
    // Modal states
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        priority: 'MEDIUM',
        status: 'TODO',
        dueDate: '',
        estimatedEffort: ''
    });

    const [formError, setFormError] = useState('');
    const [modalAiGlow, setModalAiGlow] = useState(false);

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    // Calculate metrics
    const totalTasks = tasks.length;
    const todoTasks = tasks.filter(t => t.status === 'TODO').length;
    const progressTasks = tasks.filter(t => t.status === 'IN_PROGRESS').length;
    const doneTasks = tasks.filter(t => t.status === 'DONE').length;
    const completionRate = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

    const handleOpenCreateModal = () => {
        setEditingTask(null);
        setFormData({
            title: '',
            description: '',
            priority: 'MEDIUM',
            status: 'TODO',
            dueDate: '',
            estimatedEffort: ''
        });
        setFormError('');
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (task) => {
        setEditingTask(task);
        setFormData({
            title: task.title,
            description: task.description || '',
            priority: task.priority,
            status: task.status,
            dueDate: task.dueDate || '',
            estimatedEffort: task.estimatedEffort || ''
        });
        setFormError('');
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingTask(null);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleAiAutocomplete = async () => {
        if (!formData.title) {
            setFormError('Please enter a task title first so AI can generate details!');
            return;
        }
        setFormError('');
        setModalAiGlow(true);
        
        const res = await generateAiTaskDetails(formData.title);
        
        if (res.success && res.details) {
            setFormData(prev => ({
                ...prev,
                description: res.details.description,
                priority: res.details.priority,
                estimatedEffort: res.details.estimatedEffort
            }));
        } else {
            setFormError(res.message || 'AI service failed. Using local heuristic predictions.');
        }
        setModalAiGlow(false);
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setFormError('');

        if (!formData.title.trim()) {
            setFormError('Task title is required.');
            return;
        }

        const payload = {
            ...formData,
            dueDate: formData.dueDate ? formData.dueDate : null
        };

        let result;
        if (editingTask) {
            result = await updateTask(editingTask.id, payload);
        } else {
            result = await createTask(payload);
        }

        if (result.success) {
            handleCloseModal();
        } else {
            setFormError(result.message || 'An error occurred while saving.');
        }
    };

    const handleQuickMove = async (task, nextStatus) => {
        const payload = {
            title: task.title,
            description: task.description || '',
            priority: task.priority,
            status: nextStatus,
            dueDate: task.dueDate || null,
            estimatedEffort: task.estimatedEffort || ''
        };
        await updateTask(task.id, payload);
    };

    const handleDeleteClick = async (id) => {
        if (window.confirm('Are you sure you want to delete this task? This action will write a cryptographically signed deleteTask block to the ledger.')) {
            await deleteTask(id);
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'HIGH':
                return 'text-brand-danger bg-brand-danger/10 border-brand-danger/25';
            case 'MEDIUM':
                return 'text-brand-warning bg-brand-warning/10 border-brand-warning/25';
            case 'LOW':
                return 'text-brand-success bg-brand-success/10 border-brand-success/25';
            default:
                return 'text-slate-400 bg-slate-800 border-white/5';
        }
    };

    return (
        <div className="space-y-8">
            {/* Ambient Pulse in Glows */}
            <div className="absolute top-1/3 right-1/4 w-[450px] h-[450px] bg-brand-indigo/5 rounded-full blur-3xl -z-10 animate-pulse-slow"></div>

            {/* Top row: Profile & Navigation */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight">
                        Task Control Center
                    </h1>
                    <p className="text-slate-400 mt-1">
                        Welcome back, <span className="text-brand-indigo font-bold">{user?.username}</span>. Manage your projects and audit trail.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={onViewLedger}
                        className="inline-flex items-center gap-2 py-2 px-4 glass-card hover:bg-slate-800/60 font-semibold text-sm border border-white/5 hover:border-white/10"
                    >
                        <Layers className="h-4.5 w-4.5 text-brand-indigo" />
                        Audit Ledger
                    </button>
                    <button
                        onClick={handleOpenCreateModal}
                        className="inline-flex items-center gap-2 py-2 px-4 rounded-xl bg-gradient-to-r from-brand-indigo to-brand-violet hover:from-brand-indigo hover:to-brand-indigo text-white font-bold text-sm shadow-lg shadow-brand-indigo/15 active:scale-95 transition-all"
                    >
                        <Plus className="h-5 w-5" />
                        Add New Task
                    </button>
                </div>
            </div>

            {/* Metrics Dashboard Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                {/* Stat 1: Completion rate card */}
                <div className="glass-panel p-5 flex items-center justify-between">
                    <div className="space-y-1">
                        <div className="text-slate-400 text-xs font-bold uppercase tracking-wider">Completion Rate</div>
                        <div className="text-3xl font-black">{completionRate}%</div>
                        <div className="flex items-center gap-1 text-brand-success text-xs font-bold mt-1">
                            <TrendingUp className="h-3 w-3" />
                            <span>Active metrics</span>
                        </div>
                    </div>
                    {/* Visual Progress Arc */}
                    <div className="relative h-16 w-16 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90">
                            <circle cx="32" cy="32" r="26" stroke="rgba(255,255,255,0.05)" strokeWidth="5" fill="transparent" />
                            <circle cx="32" cy="32" r="26" stroke="url(#indigoGrad)" strokeWidth="5" fill="transparent" 
                                    strokeDasharray={2 * Math.PI * 26} 
                                    strokeDashoffset={2 * Math.PI * 26 * (1 - completionRate / 100)} />
                            <defs>
                                <linearGradient id="indigoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stopColor="#6366F1" />
                                    <stop offset="100%" stopColor="#8B5CF6" />
                                </linearGradient>
                            </defs>
                        </svg>
                        <span className="absolute text-xs font-mono font-bold">{doneTasks}/{totalTasks}</span>
                    </div>
                </div>

                {/* Stat 2: Todo */}
                <div className="glass-card p-5 flex items-center gap-4 border-l-4 border-l-brand-warning">
                    <div className="p-3 bg-brand-warning/10 text-brand-warning rounded-xl">
                        <ClipboardList className="h-6 w-6" />
                    </div>
                    <div>
                        <div className="text-slate-400 text-xs font-bold uppercase tracking-wider">To Do</div>
                        <div className="text-2xl font-black mt-0.5">{todoTasks}</div>
                    </div>
                </div>

                {/* Stat 3: In Progress */}
                <div className="glass-card p-5 flex items-center gap-4 border-l-4 border-l-brand-sapphire">
                    <div className="p-3 bg-brand-sapphire/10 text-brand-sapphire rounded-xl">
                        <Clock className="h-6 w-6 animate-pulse" />
                    </div>
                    <div>
                        <div className="text-slate-400 text-xs font-bold uppercase tracking-wider">In Progress</div>
                        <div className="text-2xl font-black mt-0.5">{progressTasks}</div>
                    </div>
                </div>

                {/* Stat 4: Done */}
                <div className="glass-card p-5 flex items-center gap-4 border-l-4 border-l-brand-success">
                    <div className="p-3 bg-brand-success/10 text-brand-success rounded-xl">
                        <CheckSquare className="h-6 w-6" />
                    </div>
                    <div>
                        <div className="text-slate-400 text-xs font-bold uppercase tracking-wider">Completed</div>
                        <div className="text-2xl font-black mt-0.5">{doneTasks}</div>
                    </div>
                </div>
            </div>

            {/* MAIN KANBAN BOARD */}
            {isLoading ? (
                <div className="text-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-indigo mx-auto mb-4"></div>
                    <p className="text-slate-400 font-semibold">Synchronizing Task Control Center...</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* COLUMN 1: TODO */}
                    <div className="glass-panel p-5 column-glow-todo flex flex-col min-h-[500px]">
                        <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
                            <h3 className="font-bold text-lg flex items-center gap-2 text-brand-warning">
                                <ClipboardList className="h-5 w-5" />
                                To Do
                            </h3>
                            <span className="bg-brand-warning/10 text-brand-warning font-black px-2.5 py-0.5 rounded-md text-xs font-mono">
                                {todoTasks}
                            </span>
                        </div>
                        <div className="space-y-4 flex-1 overflow-y-auto">
                            {tasks.filter(t => t.status === 'TODO').map(task => (
                                <TaskCard key={task.id} task={task} onEdit={handleOpenEditModal} onDelete={handleDeleteClick} onMove={handleQuickMove} />
                            ))}
                            {todoTasks === 0 && (
                                <div className="text-center py-10 text-slate-500 border border-dashed border-white/5 rounded-xl">
                                    No tasks in queue
                                </div>
                            )}
                        </div>
                    </div>

                    {/* COLUMN 2: IN PROGRESS */}
                    <div className="glass-panel p-5 column-glow-progress flex flex-col min-h-[500px]">
                        <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
                            <h3 className="font-bold text-lg flex items-center gap-2 text-brand-sapphire">
                                <Clock className="h-5 w-5" />
                                In Progress
                            </h3>
                            <span className="bg-brand-sapphire/10 text-brand-sapphire font-black px-2.5 py-0.5 rounded-md text-xs font-mono">
                                {progressTasks}
                            </span>
                        </div>
                        <div className="space-y-4 flex-1 overflow-y-auto">
                            {tasks.filter(t => t.status === 'IN_PROGRESS').map(task => (
                                <TaskCard key={task.id} task={task} onEdit={handleOpenEditModal} onDelete={handleDeleteClick} onMove={handleQuickMove} />
                            ))}
                            {progressTasks === 0 && (
                                <div className="text-center py-10 text-slate-500 border border-dashed border-white/5 rounded-xl">
                                    No active execution items
                                </div>
                            )}
                        </div>
                    </div>

                    {/* COLUMN 3: DONE */}
                    <div className="glass-panel p-5 column-glow-done flex flex-col min-h-[500px]">
                        <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
                            <h3 className="font-bold text-lg flex items-center gap-2 text-brand-success">
                                <CheckCircle2 className="h-5 w-5" />
                                Done
                            </h3>
                            <span className="bg-brand-success/10 text-brand-success font-black px-2.5 py-0.5 rounded-md text-xs font-mono">
                                {doneTasks}
                            </span>
                        </div>
                        <div className="space-y-4 flex-1 overflow-y-auto">
                            {tasks.filter(t => t.status === 'DONE').map(task => (
                                <TaskCard key={task.id} task={task} onEdit={handleOpenEditModal} onDelete={handleDeleteClick} onMove={handleQuickMove} />
                            ))}
                            {doneTasks === 0 && (
                                <div className="text-center py-10 text-slate-500 border border-dashed border-white/5 rounded-xl">
                                    No completions logged
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ADD / EDIT GLASS MODAL */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
                    <div className={`w-full max-w-2xl bg-slate-900/90 border border-white/10 p-6 md:p-8 rounded-2xl shadow-2xl relative transition-all duration-300 ${
                        modalAiGlow ? 'shadow-brand-indigo/20 ring-2 ring-brand-indigo/30 animate-pulse-slow' : ''
                    }`}>
                        
                        {/* Close button */}
                        <button
                            onClick={handleCloseModal}
                            className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-all"
                        >
                            <X className="h-5 w-5" />
                        </button>

                        {/* Title */}
                        <h3 className="text-2xl font-extrabold flex items-center gap-2 mb-6 bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                            {editingTask ? 'Modify Control Task' : 'Provision Control Task'}
                        </h3>

                        {/* Error box */}
                        {formError && (
                            <div className="flex items-center gap-2.5 p-3.5 bg-brand-danger/10 border border-brand-danger/25 rounded-xl text-brand-danger text-sm font-medium mb-6">
                                <AlertCircle className="h-5 w-5 shrink-0" />
                                <span>{formError}</span>
                            </div>
                        )}

                        {/* Form */}
                        <form onSubmit={handleFormSubmit} className="space-y-5">
                            {/* Input Title + AI Button */}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Task Title</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        name="title"
                                        required
                                        placeholder="e.g. Prepare client deck"
                                        value={formData.title}
                                        onChange={handleInputChange}
                                        className="glass-input flex-1"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleAiAutocomplete}
                                        disabled={aiGenerating}
                                        title="Auto-generate description, suggested priority and estimated hours using Gemini AI"
                                        className="inline-flex items-center gap-2 py-2 px-4 rounded-lg bg-slate-950/60 border border-brand-indigo/30 hover:border-brand-indigo text-brand-indigo font-bold text-sm shadow-md transition-all duration-300 hover:shadow-brand-indigo/10 hover:bg-slate-950 disabled:opacity-50 disabled:pointer-events-none active:scale-95"
                                    >
                                        {aiGenerating ? (
                                            <>
                                                <RefreshCw className="h-4.5 w-4.5 animate-spin" />
                                                Thinking...
                                            </>
                                        ) : (
                                            <>
                                                <Wand2 className="h-4.5 w-4.5 animate-bounce" />
                                                AI Generate
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Description */}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Description</label>
                                <textarea
                                    name="description"
                                    rows="4"
                                    placeholder="Outline task deliverables and checkpoints..."
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    className="glass-input resize-none"
                                />
                            </div>

                            {/* Priority & Status Selection */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Priority Level</label>
                                    <select
                                        name="priority"
                                        value={formData.priority}
                                        onChange={handleInputChange}
                                        className="glass-input"
                                    >
                                        <option value="LOW">LOW</option>
                                        <option value="MEDIUM">MEDIUM</option>
                                        <option value="HIGH">HIGH</option>
                                    </select>
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Execution Status</label>
                                    <select
                                        name="status"
                                        value={formData.status}
                                        onChange={handleInputChange}
                                        className="glass-input"
                                    >
                                        <option value="TODO">TODO</option>
                                        <option value="IN_PROGRESS">IN PROGRESS</option>
                                        <option value="DONE">DONE</option>
                                    </select>
                                </div>
                            </div>

                            {/* Due Date & Effort */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                                        <Calendar className="h-3.5 w-3.5 text-slate-500" />
                                        Due Date
                                    </label>
                                    <input
                                        type="date"
                                        name="dueDate"
                                        value={formData.dueDate}
                                        onChange={handleInputChange}
                                        className="glass-input font-mono"
                                    />
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                                        <Sparkles className="h-3.5 w-3.5 text-brand-indigo" />
                                        Estimated Effort
                                    </label>
                                    <input
                                        type="text"
                                        name="estimatedEffort"
                                        placeholder="e.g. 4 hours or 2 days"
                                        value={formData.estimatedEffort}
                                        onChange={handleInputChange}
                                        className="glass-input"
                                    />
                                </div>
                            </div>

                            {/* Submit Buttons */}
                            <div className="flex justify-end gap-3 pt-6 border-t border-slate-800 mt-6">
                                <button
                                    type="button"
                                    onClick={handleCloseModal}
                                    className="py-2.5 px-5 rounded-xl border border-white/5 hover:border-white/10 font-bold text-sm text-slate-400 hover:text-white transition-all hover:bg-white/5 active:scale-95"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="py-2.5 px-6 rounded-xl bg-gradient-to-r from-brand-indigo to-brand-violet hover:from-brand-indigo hover:to-brand-indigo text-white font-bold text-sm shadow-lg shadow-brand-indigo/15 active:scale-[0.98] transition-all"
                                >
                                    {editingTask ? 'Commit Changes' : 'Provision Task'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

// Task Card sub-component
const TaskCard = ({ task, onEdit, onDelete, onMove }) => {
    const getPriorityStyle = (priority) => {
        switch (priority) {
            case 'HIGH':
                return 'bg-brand-danger/10 text-brand-danger border-brand-danger/20';
            case 'MEDIUM':
                return 'bg-brand-warning/10 text-brand-warning border-brand-warning/20';
            case 'LOW':
                return 'bg-brand-success/10 text-brand-success border-brand-success/20';
            default:
                return 'bg-slate-800 text-slate-400 border-slate-700/50';
        }
    };

    const formatDateDisplay = (dateStr) => {
        if (!dateStr) return null;
        const d = new Date(dateStr);
        return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    };

    return (
        <div className="glass-card p-4 hover:border-white/10 hover:shadow-xl hover:translate-y-[-2px] duration-300 relative group border border-white/5">
            {/* Top row: Priority & Edit button */}
            <div className="flex items-center justify-between mb-2">
                <span className={`text-[10px] font-black uppercase tracking-wider py-0.5 px-2 rounded-full border ${getPriorityStyle(task.priority)}`}>
                    {task.priority}
                </span>
                
                {/* Actions */}
                <div className="flex items-center gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                    <button
                        onClick={() => onEdit(task)}
                        title="Edit task"
                        className="p-1 hover:text-white rounded hover:bg-white/5 text-slate-400 transition-all"
                    >
                        <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                        onClick={() => onDelete(task.id)}
                        title="Delete task and log to ledger"
                        className="p-1 hover:text-brand-danger rounded hover:bg-white/5 text-slate-400 transition-all"
                    >
                        <Trash2 className="h-4 w-4" />
                    </button>
                </div>
            </div>

            {/* Details */}
            <h4 className="text-slate-100 font-bold text-base leading-snug pr-4 mb-2 truncate" title={task.title}>
                {task.title}
            </h4>
            <p className="text-slate-400 text-xs line-clamp-2 leading-relaxed mb-4">
                {task.description || 'No description provided.'}
            </p>

            {/* Bottom Row: Info & Fast navigation */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-800/80">
                {/* Due Date & Effort */}
                <div className="flex flex-wrap gap-2 text-[10px] font-bold text-slate-400">
                    {task.dueDate && (
                        <span className="flex items-center gap-1 bg-slate-950/40 py-1 px-2 rounded border border-white/5">
                            <Calendar className="h-3 w-3 text-slate-500" />
                            {formatDateDisplay(task.dueDate)}
                        </span>
                    )}
                    {task.estimatedEffort && (
                        <span className="flex items-center gap-1 bg-slate-950/40 py-1 px-2 rounded border border-white/5 text-brand-indigo">
                            <Clock className="h-3 w-3" />
                            {task.estimatedEffort}
                        </span>
                    )}
                </div>

                {/* Action Arrows to move columns quickly */}
                <div className="flex items-center gap-1">
                    {task.status !== 'TODO' && (
                        <button
                            onClick={() => onMove(task, task.status === 'DONE' ? 'IN_PROGRESS' : 'TODO')}
                            title="Move back"
                            className="p-1 hover:text-brand-indigo text-slate-500 rounded hover:bg-slate-950/40 transition-colors text-[10px] font-bold flex items-center"
                        >
                            &larr;
                        </button>
                    )}
                    {task.status !== 'DONE' && (
                        <button
                            onClick={() => onMove(task, task.status === 'TODO' ? 'IN_PROGRESS' : 'DONE')}
                            title="Move forward"
                            className="p-1 hover:text-brand-indigo text-slate-500 rounded hover:bg-slate-950/40 transition-colors text-[10px] font-bold flex items-center"
                        >
                            <ArrowRight className="h-3 w-3" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DashboardView;
