import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import { analyzePasswordStrength } from '../utils/passwordUtils';

const StrengthMeter = ({ password }) => {
    const { score, label } = analyzePasswordStrength(password);
    const colors = ['bg-gray-700', 'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500', 'bg-emerald-500'];
    
    return (
        <div className="mt-2 space-y-1.5 px-1">
            <div className="flex gap-1 h-1">
                {[1, 2, 3, 4, 5].map((idx) => (
                    <div 
                        key={idx} 
                        className={`flex-1 rounded-full transition-colors duration-500 ${idx <= score ? colors[score] : 'bg-white/10'}`}
                    ></div>
                ))}
            </div>
            <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider">
                <span className="text-gray-500">Security Strength</span>
                <span className={score > 0 ? colors[score].replace('bg-', 'text-') : 'text-gray-600'}>{label}</span>
            </div>
        </div>
    );
};

const Auth = () => {
    const { login, register } = useAuth();
    // ... (state lines 9-16)
    const navigate = useNavigate();
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [masterPassword, setMasterPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            if (isLogin) {
                await login(email, password, masterPassword);
            } else {
                await register(email, password, masterPassword);
            }
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Authentication failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center gradient-bg p-4 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/20 rounded-full blur-[100px] -z-10 translate-x-1/2 -translate-y-1/2"></div>
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/20 rounded-full blur-[100px] -z-10 -translate-x-1/2 translate-y-1/2"></div>

            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass w-full max-w-md rounded-[2.5rem] p-10 shadow-2xl relative z-10 border-white/5"
            >
                <div className="text-center mb-8">
                    <div className="flex justify-center mb-4">
                        <motion.div 
                            whileHover={{ rotate: 360 }}
                            transition={{ duration: 0.7 }}
                            className="bg-gradient-to-tr from-indigo-500 to-indigo-700 p-4 rounded-3xl shadow-xl shadow-indigo-600/30 ring-4 ring-indigo-500/20"
                        >
                            <ShieldCheck size={36} className="text-white" />
                        </motion.div>
                    </div>
                    <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">SecureVault</h1>
                    <p className="text-indigo-400/60 text-sm font-medium">{isLogin ? 'Unlock your digital safe' : 'Create your zero-knowledge vault'}</p>
                </div>

                <AnimatePresence mode="wait">
                    {error && (
                        <motion.div 
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 mb-6 text-red-200 text-sm flex items-center gap-3 overflow-hidden shadow-lg shadow-red-500/5 text-center justify-center"
                        >
                            <span className="shrink-0 w-5 h-5 bg-red-500 rounded-full text-[10px] flex items-center justify-center text-white font-bold">!</span> {error}
                        </motion.div>
                    )}
                </AnimatePresence>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-1.5">
                        <label className="text-gray-500 text-[11px] font-bold uppercase tracking-widest ml-1">Email address</label>
                        <div className="relative group">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-indigo-400 transition-colors" size={18} />
                            <input 
                                type="email" 
                                required
                                placeholder="name@example.com"
                                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium placeholder:text-gray-600"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-gray-500 text-[11px] font-bold uppercase tracking-widest ml-1">Login Password</label>
                        <div className="relative group">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-indigo-400 transition-colors" size={18} />
                            <input 
                                type={showPassword ? 'text' : 'password'} 
                                required
                                placeholder="••••••••"
                                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-12 text-white focus:outline-none focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium placeholder:text-gray-600"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <button 
                                type="button" 
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-indigo-400 transition-colors"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                        {!isLogin && <StrengthMeter password={password} />}
                    </div>

                    {!isLogin && (
                        <div className="space-y-1.5 pt-2">
                            <label className="text-gray-500 text-[11px] font-bold uppercase tracking-widest ml-1 flex items-center gap-1">
                                Master Password <span className="text-red-500/60 lowercase italic font-normal">(Crucial)</span>
                            </label>
                            <div className="relative group">
                                <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-indigo-400 transition-colors" size={18} />
                                <input 
                                    type="password" 
                                    required
                                    placeholder="Your secret encryption key"
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium placeholder:text-gray-600"
                                    value={masterPassword}
                                    onChange={(e) => setMasterPassword(e.target.value)}
                                />
                            </div>
                            <StrengthMeter password={masterPassword} />
                        </div>
                    )}

                    {isLogin && (
                        <div className="space-y-1.5">
                            <label className="text-gray-500 text-[11px] font-bold uppercase tracking-widest ml-1">Master Password to Unlock</label>
                            <div className="relative group">
                                <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-indigo-400 transition-colors" size={18} />
                                <input 
                                    type="password" 
                                    required
                                    placeholder="Verify your encryption key"
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium placeholder:text-gray-600"
                                    value={masterPassword}
                                    onChange={(e) => setMasterPassword(e.target.value)}
                                />
                            </div>
                        </div>
                    )}

                    <button 
                        type="submit" 
                        disabled={loading}
                        className="btn-submit mt-4 flex justify-center items-center h-12"
                    >
                        {loading ? <Loader2 className="animate-spin" size={24} /> : (isLogin ? 'Unlock Vault' : 'Create Account')}
                    </button>
                </form>

                <div className="mt-8 text-center">
                    <button 
                        onClick={() => setIsLogin(!isLogin)}
                        className="text-gray-400 text-sm hover:text-white transition underline underline-offset-4 decoration-indigo-500/50"
                    >
                        {isLogin ? "Don't have a vault? Create your safe now" : "Already have a vault? Click to sign in"}
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

export default Auth;
