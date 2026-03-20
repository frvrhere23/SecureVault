import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { deriveKey } from '../utils/cryptoUtils';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [masterKey, setMasterKey] = useState(null); // The derived key (PBKDF2) stored in RAM
    const [loading, setLoading] = useState(true);
    const [lastActivity, setLastActivity] = useState(Date.now());
    
    const INACTIVITY_TIMEOUT = 10 * 60 * 1000; // 10 minutes auto-lock

    // Use a ref for logout to break the circular dependency with api instance
    const logoutRef = React.useRef();

    const logout = useCallback(async () => {
        try { await api.post('/auth/logout'); } catch {}
        setUser(null);
        setMasterKey(null);
        delete api.defaults.headers.common['Authorization'];
    }, []);

    // Keep the ref updated with the latest logout session
    useEffect(() => {
        logoutRef.current = logout;
    }, [logout]);

    const api = React.useMemo(() => {
        const instance = axios.create({
            baseURL: import.meta.env.VITE_API_URL || '/api',
            withCredentials: true
        });

        instance.interceptors.response.use(
            (response) => response,
            async (error) => {
                const originalRequest = error.config;
                if (error.response?.status === 401 && !originalRequest._retry) {
                    originalRequest._retry = true;
                    try {
                        const { data } = await axios.post('/api/auth/refresh', {}, { withCredentials: true });
                        instance.defaults.headers.common['Authorization'] = `Bearer ${data.accessToken}`;
                        originalRequest.headers['Authorization'] = `Bearer ${data.accessToken}`;
                        return instance(originalRequest);
                    } catch (refreshError) {
                        if (logoutRef.current) logoutRef.current();
                        return Promise.reject(refreshError);
                    }
                }
                return Promise.reject(error);
            }
        );
        return instance;
    }, []); // Empty dependencies! Stable forever.

    const login = async (email, password, masterPassword) => {
        const { data } = await api.post('/auth/login', { email, password });
        setUser(data.user);
        api.defaults.headers.common['Authorization'] = `Bearer ${data.accessToken}`;
        
        // Derive the master key and store it ONLY in RAM
        const key = await deriveKey(masterPassword, data.user.id);
        setMasterKey(key);
        
        setLastActivity(Date.now());
    };

    const register = async (email, password, masterPassword) => {
        const { data } = await api.post('/auth/register', { email, password });
        setUser(data.user);
        api.defaults.headers.common['Authorization'] = `Bearer ${data.accessToken}`;
        
        // Derive and store master key
        const key = await deriveKey(masterPassword, data.user.id);
        setMasterKey(key);
        
        setLastActivity(Date.now());
    };

    // Auto-lock on inactivity logic
    useEffect(() => {
        const checkInactivity = () => {
            if (masterKey && Date.now() - lastActivity > INACTIVITY_TIMEOUT) {
                console.log("Auto-locking vault due to inactivity...");
                setMasterKey(null); // Clear key from RAM
            }
        };

        const interval = setInterval(checkInactivity, 60000); // Check once a minute
        
        const resetTimer = () => setLastActivity(Date.now());
        window.addEventListener('mousemove', resetTimer);
        window.addEventListener('keydown', resetTimer);

        return () => {
            clearInterval(interval);
            window.removeEventListener('mousemove', resetTimer);
            window.removeEventListener('keydown', resetTimer);
        };
    }, [masterKey, lastActivity]);

    useEffect(() => {
        // Initial check for session (health or user profile check)
        const fetchUser = async () => {
            try {
                // If there's a refresh token cookie, we can try to refresh on mount
                const { data } = await axios.post('/api/auth/refresh', {}, { withCredentials: true });
                api.defaults.headers.common['Authorization'] = `Bearer ${data.accessToken}`;
                // This doesn't fetch user data but we can get it from the refresh call if needed
                // For simplicity, we'll let login/register set the user for now
            } catch (err) {}
            setLoading(false);
        };
        fetchUser();
    }, []);

    return (
        <AuthContext.Provider value={{ user, masterKey, loading, login, register, logout, api, setMasterKey }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
