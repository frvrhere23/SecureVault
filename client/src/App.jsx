import React, { useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import { deriveKey } from './utils/cryptoUtils';
import { ShieldAlert, Key, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ProtectedRoute = ({ children }) => {
    const { user, masterKey, loading, setMasterKey } = useAuth();
    const [unlocking, setUnlocking] = useState(false);
    const [masterPass, setMasterPass] = useState('');
    const location = useLocation();

    if (loading) return (
        <div className="min-h-screen bg-[#0f172a] flex items-center justify-center text-indigo-400">
            <Loader2 className="animate-spin" size={48} />
        </div>
    );

    if (!user) return <Navigate to="/auth" state={{ from: location }} />;

    // If logged in but master key is missing (auto-locked or refreshed)
    if (!masterKey) {
        const handleUnlock = async (e) => {
            e.preventDefault();
            setUnlocking(true);
            try {
                // Re-derive the key from the master password
                const key = await deriveKey(masterPass, user.id);
                setMasterKey(key);
            } catch (err) {
                alert('Invalid master password');
            } finally {
                setUnlocking(false);
            }
        };

        return (
            <div className="min-h-screen gradient-bg flex items-center justify-center p-4 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full bg-black/40 backdrop-blur-md z-0"></div>
                
                <motion.div 
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    className="glass w-full max-w-sm rounded-[40px] p-10 text-center relative z-10 shadow-[0_32px_100px_rgba(0,0,0,0.5)] border-white/5"
                >
                    <div className="bg-gradient-to-tr from-indigo-500 to-indigo-700 w-24 h-24 rounded-[32px] flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-indigo-600/30 ring-4 ring-indigo-500/20 active:scale-95 transition-transform duration-300">
                        <Key size={40} className="text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">Vault is Locked</h2>
                    <p className="text-gray-400 text-sm mb-10 leading-relaxed px-4">Your session is active, but your data is encrypted. Enter your master password to unlock.</p>
                    
                    <form onSubmit={handleUnlock} className="space-y-4">
                        <div className="relative group">
                            <input 
                                type="password" 
                                required
                                placeholder="Master Password"
                                value={masterPass}
                                onChange={(e) => setMasterPass(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 text-white focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-center tracking-[0.25em]"
                            />
                        </div>
                        <button 
                            type="submit" 
                            disabled={unlocking}
                            className="w-full bg-white text-black hover:bg-gray-200 py-5 rounded-2xl font-bold transition-all shadow-xl active:scale-95 flex items-center justify-center gap-3"
                        >
                            {unlocking ? <Loader2 className="animate-spin" size={20} /> : 'Unlock Access'}
                        </button>
                    </form>

                    <div className="mt-8 flex items-center justify-center gap-2 text-indigo-400/60 text-xs font-bold uppercase tracking-widest">
                        <ShieldAlert size={14} /> Zero-Knowledge Layer
                    </div>
                </motion.div>
            </div>
        );
    }

    return children;
};

const App = () => {
    return (
        <Routes>
            <Route path="/auth" element={<Auth />} />
            <Route path="/dashboard" element={
                <ProtectedRoute>
                    <Dashboard />
                </ProtectedRoute>
            } />
            <Route path="/" element={<Navigate to="/dashboard" />} />
        </Routes>
    );
};

export default App;
