import React, { createContext, useState, useEffect, useContext } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token') || null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const API_URL = 'http://localhost:8080/api';

    useEffect(() => {
        if (token) {
            // Decrypt standard claims from JWT payload (without external libraries)
            try {
                const payloadBase64 = token.split('.')[1];
                const decodedJson = atob(payloadBase64);
                const decodedClaims = JSON.parse(decodedJson);
                
                // Check token expiration
                const currentTime = Date.now() / 1000;
                if (decodedClaims.exp < currentTime) {
                    logout();
                } else {
                    setUser({
                        id: parseInt(decodedClaims.sub),
                        username: decodedClaims.username,
                        email: decodedClaims.email
                    });
                }
            } catch (err) {
                console.error("Failed to parse JWT", err);
                logout();
            }
        } else {
            setUser(null);
        }
        setLoading(false);
    }, [token]);

    const login = async (username, password) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Authentication failed');
            }

            localStorage.setItem('token', data.token);
            setToken(data.token);
            setUser({
                id: data.id,
                username: data.username,
                email: data.email
            });
            setLoading(false);
            return { success: true };
        } catch (err) {
            setError(err.message);
            setLoading(false);
            return { success: false, message: err.message };
        }
    };

    const register = async (username, email, password) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Registration failed');
            }

            setLoading(false);
            return { success: true, message: data.message };
        } catch (err) {
            setError(err.message);
            setLoading(false);
            return { success: false, message: err.message };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
        setError(null);
    };

    const getAuthHeaders = () => {
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        };
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, error, login, register, logout, getAuthHeaders, API_URL }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
