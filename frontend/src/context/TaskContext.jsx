import React, { createContext, useState, useContext, useCallback } from 'react';
import { useAuth } from './AuthContext';

const TaskContext = createContext(null);

export const TaskProvider = ({ children }) => {
    const { getAuthHeaders, API_URL } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [ledger, setLedger] = useState([]);
    const [verificationStatus, setVerificationStatus] = useState(null);
    const [isVerifying, setIsVerifying] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [aiGenerating, setAiGenerating] = useState(false);
    const [error, setError] = useState(null);

    const fetchTasks = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await fetch(`${API_URL}/tasks`, {
                headers: getAuthHeaders()
            });
            if (!response.ok) throw new Error('Failed to fetch tasks');
            const data = await response.json();
            setTasks(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    }, [API_URL, getAuthHeaders]);

    const createTask = async (taskData) => {
        setError(null);
        try {
            const response = await fetch(`${API_URL}/tasks`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(taskData)
            });
            if (!response.ok) throw new Error('Failed to create task');
            const newTask = await response.json();
            setTasks(prev => [newTask, ...prev]);
            // Refresh ledger to log transaction
            fetchLedger();
            return { success: true, task: newTask };
        } catch (err) {
            setError(err.message);
            return { success: false, message: err.message };
        }
    };

    const updateTask = async (id, taskData) => {
        setError(null);
        try {
            const response = await fetch(`${API_URL}/tasks/${id}`, {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: JSON.stringify(taskData)
            });
            if (!response.ok) throw new Error('Failed to update task');
            const updatedTask = await response.json();
            setTasks(prev => prev.map(t => t.id === id ? updatedTask : t));
            // Refresh ledger to log transaction
            fetchLedger();
            return { success: true, task: updatedTask };
        } catch (err) {
            setError(err.message);
            return { success: false, message: err.message };
        }
    };

    const deleteTask = async (id) => {
        setError(null);
        try {
            const response = await fetch(`${API_URL}/tasks/${id}`, {
                method: 'DELETE',
                headers: getAuthHeaders()
            });
            if (!response.ok) throw new Error('Failed to delete task');
            setTasks(prev => prev.filter(t => t.id !== id));
            // Refresh ledger to log transaction
            fetchLedger();
            return { success: true };
        } catch (err) {
            setError(err.message);
            return { success: false, message: err.message };
        }
    };

    const generateAiTaskDetails = async (title) => {
        setAiGenerating(true);
        setError(null);
        try {
            const response = await fetch(`${API_URL}/ai/generate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ title })
            });
            if (!response.ok) throw new Error('AI service failed to respond');
            const details = await response.json();
            return { success: true, details };
        } catch (err) {
            console.error("AI service error", err);
            return { success: false, message: err.message };
        } finally {
            setAiGenerating(false);
        }
    };

    const fetchLedger = useCallback(async () => {
        try {
            const response = await fetch(`${API_URL}/blockchain`, {
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            if (!response.ok) throw new Error('Failed to fetch blockchain ledger');
            const data = await response.json();
            setLedger(data);
        } catch (err) {
            console.error("Blockchain ledger fetch error", err);
        }
    }, [API_URL]);

    const verifyLedger = async () => {
        setIsVerifying(true);
        try {
            const response = await fetch(`${API_URL}/blockchain/verify`, {
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            if (!response.ok) throw new Error('Blockchain verification failed');
            const result = await response.json();
            setVerificationStatus(result);
            return result;
        } catch (err) {
            console.error("Verification error", err);
            return { isValid: false, message: err.message };
        } finally {
            setIsVerifying(false);
        }
    };

    return (
        <TaskContext.Provider value={{
            tasks, ledger, verificationStatus, isVerifying, isLoading, aiGenerating, error,
            fetchTasks, createTask, updateTask, deleteTask, generateAiTaskDetails, fetchLedger, verifyLedger
        }}>
            {children}
        </TaskContext.Provider>
    );
};

export const useTasks = () => useContext(TaskContext);
