import React, { useState } from 'react';
import { useVault } from '../context/VaultContext';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Search, Plus, LogOut, Copy, Check, Eye, EyeOff, Edit3, Trash2, 
    ShieldCheck, Globe, Key, FileText, User, Loader2,
    CreditCard, ShieldAlert
} from 'lucide-react';
import { generateSecurePassword, analyzePasswordStrength } from '../utils/passwordUtils';

const PasswordGenerator = ({ onGenerate }) => {
    const [length, setLength] = useState(16);
    const [options, setOptions] = useState({ numbers: true, symbols: true, uppercase: true });
    
    return (
        <div className="bg-black/20 rounded-2xl p-4 border border-white/5 space-y-4">
            <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Generator</span>
                <span className="text-xs font-bold text-indigo-400">{length} chars</span>
            </div>
            <input 
                type="range" min="8" max="32" value={length} 
                onChange={(e) => setLength(parseInt(e.target.value))}
                className="w-full accent-indigo-500 h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex gap-2">
                {Object.keys(options).map(opt => (
                    <button 
                        key={opt} type="button"
                        onClick={() => setOptions(prev => ({ ...prev, [opt]: !prev[opt] }))}
                        className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold border transition-all ${options[opt] ? 'bg-indigo-600/20 border-indigo-500/40 text-white' : 'bg-white/5 border-transparent text-gray-600'}`}
                    >
                        {opt.charAt(0).toUpperCase() + opt.slice(1)}
                    </button>
                ))}
            </div>
            <button 
                type="button"
                onClick={() => onGenerate(generateSecurePassword(length, options))}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition-all shadow-lg shadow-indigo-600/10 active:scale-95 flex items-center justify-center gap-2"
            >
                <Plus size={14} /> Generate & Use
            </button>
        </div>
    );
};

const Dashboard = () => {
    const { items, loading, error, addItem, removeItem, editItem } = useVault();
    const { logout, user } = useAuth();
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('all');
    const [isAdding, setIsAdding] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [copyTimeout, setCopyTimeout] = useState(null);
    const [copiedId, setCopiedId] = useState(null);
    const [showPlain, setShowPlain] = useState({});
    const [showGenerator, setShowGenerator] = useState(false);

    // Form states
    const [formData, setFormData] = useState({ name: '', username: '', password: '', url: '', notes: '', itemType: 'login' });

    const handleCopy = (text, id) => {
        if (!text) return;
        navigator.clipboard.writeText(text);
        setCopiedId(id);
        if (copyTimeout) clearTimeout(copyTimeout);
        const timeout = setTimeout(() => {
            setCopiedId(null);
        }, 3000);
        setCopyTimeout(timeout);
    };

    const toggleShow = (id) => {
        setShowPlain(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const filteredItems = items.filter(item => {
        const matchesSearch = (item.name?.toLowerCase().includes(search.toLowerCase()) || 
                              item.url?.toLowerCase().includes(search.toLowerCase()) || 
                              item.username?.toLowerCase().includes(search.toLowerCase()));
        const matchesFilter = filter === 'all' || item.itemType === filter;
        return matchesSearch && matchesFilter;
    });

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            if (editingItem) {
                await editItem(editingItem._id, formData, formData.itemType);
            } else {
                await addItem(formData, formData.itemType);
            }
            setIsAdding(false);
            setEditingItem(null);
            setFormData({ name: '', username: '', password: '', url: '', notes: '', itemType: 'login' });
        } catch (err) {
            alert(err.message);
        }
    };

    const handleEdit = (item) => {
        setEditingItem(item);
        setFormData({ ...item });
        setIsAdding(true);
    };

    const stats = {
        total: items.length,
        logins: items.filter(i => i.itemType === 'login').length,
        cards: items.filter(i => i.itemType === 'card').length,
        notes: items.filter(i => i.itemType === 'note').length
    };

    const strength = analyzePasswordStrength(formData.password);

    return (
        <div className="min-h-screen bg-[#020617] text-gray-200 p-4 lg:p-8 font-sans selection:bg-indigo-500/30">
            <div className="fixed top-0 left-0 w-full h-full gradient-bg -z-10 opacity-40"></div>
            
            {/* Header */}
            <header className="max-w-7xl mx-auto flex justify-between items-center mb-8 bg-white/[0.03] p-5 rounded-[2rem] border border-white/5 backdrop-blur-xl">
                <div className="flex items-center gap-4">
                    <motion.div 
                        whileHover={{ scale: 1.05 }}
                        className="bg-gradient-to-tr from-indigo-500 to-indigo-700 p-3 rounded-2xl shadow-xl shadow-indigo-600/20 ring-1 ring-white/10"
                    >
                        <ShieldCheck size={26} className="text-white" />
                    </motion.div>
                    <div className="hidden sm:block">
                        <h1 className="text-xl font-bold text-white tracking-tight">SecureVault</h1>
                        <p className="text-[10px] text-indigo-400/80 font-bold uppercase tracking-widest flex items-center gap-2">
                            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                            Zero-Knowledge Layer
                        </p>
                    </div>
                </div>
                
                <div className="flex items-center gap-4">
                    <div className="hidden md:flex items-center gap-3 bg-white/5 px-4 py-2 rounded-2xl border border-white/5">
                        <div className="text-right">
                            <p className="text-xs font-bold text-white">{user?.email?.split('@')[0]}</p>
                            <p className="text-[10px] text-indigo-400/60 font-bold">Authorized User</p>
                        </div>
                        <div className="w-8 h-8 bg-indigo-600/20 border border-indigo-500/20 rounded-xl flex items-center justify-center text-indigo-400">
                           <User size={16} />
                        </div>
                    </div>
                    <button 
                        onClick={logout}
                        className="bg-red-500/10 hover:bg-red-500/20 text-red-400 p-3 rounded-2xl transition-all border border-red-500/10"
                    >
                        <LogOut size={20} />
                    </button>
                </div>
            </header>

            <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Search & Actions Sidebar */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-white/[0.03] border border-white/5 rounded-[2.5rem] p-8 backdrop-blur-xl shadow-2xl">
                        <div className="relative group mb-8">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-indigo-400 transition-colors" size={20} />
                            <input 
                                type="text" 
                                placeholder="Search vault..."
                                className="w-full bg-black/20 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 outline-none transition-all placeholder:text-gray-600 font-medium"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            {[
                                { id: 'all', icon: <ShieldCheck size={18}/>, label: 'All Items' },
                                { id: 'login', icon: <Key size={18}/>, label: 'Passwords' },
                                { id: 'card', icon: <CreditCard size={18}/>, label: 'Payments' },
                                { id: 'note', icon: <FileText size={18}/>, label: 'Secure Notes' }
                            ].map(btn => (
                                <button 
                                    key={btn.id}
                                    onClick={() => setFilter(btn.id)}
                                    className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all font-bold text-sm ${filter === btn.id ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' : 'bg-white/5 text-gray-500 hover:bg-white/10 hover:text-gray-300'}`}
                                >
                                    {btn.icon} {btn.label}
                                    {filter === btn.id && <motion.div layoutId="activeTab" className="ml-auto w-1.5 h-1.5 bg-white rounded-full shadow-lg" />}
                                </button>
                            ))}
                        </div>

                        <div className="grid grid-cols-3 gap-3 mt-8 pt-8 border-t border-white/5">
                           <div className="text-center">
                               <p className="text-[10px] font-bold text-gray-600 uppercase mb-1">Total</p>
                               <p className="text-lg font-bold text-white">{stats.total}</p>
                           </div>
                           <div className="text-center">
                               <p className="text-[10px] font-bold text-gray-600 uppercase mb-1">Logins</p>
                               <p className="text-lg font-bold text-pink-400">{stats.logins}</p>
                           </div>
                           <div className="text-center">
                               <p className="text-[10px] font-bold text-gray-600 uppercase mb-1">Notes</p>
                               <p className="text-lg font-bold text-emerald-400">{stats.notes}</p>
                           </div>
                        </div>
                    </div>

                    <button 
                        onClick={() => { setIsAdding(true); setEditingItem(null); setFormData({ name: '', username: '', password: '', url: '', notes: '', itemType: 'login' })}}
                        className="w-full bg-indigo-600 hover:bg-indigo-500 text-white rounded-[2rem] p-6 font-bold shadow-2xl flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-95 group shadow-indigo-600/20"
                    >
                        <Plus size={24} className="group-hover:rotate-90 transition-transform" /> New Secret
                    </button>
                </div>

                {/* Items List */}
                <div className="lg:col-span-8 space-y-4">
                    <AnimatePresence mode='popLayout'>
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-32 text-indigo-400 gap-6">
                               <Loader2 className="animate-spin" size={48} />
                               <p className="font-bold tracking-[0.3em] text-[10px] uppercase opacity-60">Decrypting Storage</p>
                            </div>
                        ) : filteredItems.length === 0 ? (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-32 bg-white/[0.02] rounded-[3rem] border border-dashed border-white/10">
                                <div className="bg-indigo-600/10 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 text-indigo-600 border border-indigo-500/10 shadow-inner">
                                   <ShieldAlert size={40} />
                                </div>
                                <h3 className="text-xl font-bold text-white mb-2 underline decoration-indigo-500 decoration-4 underline-offset-4">Vault Empty</h3>
                                <p className="text-gray-500 text-sm font-medium">Your secrets are safe, but you haven't added any yet.</p>
                            </motion.div>
                        ) : (
                            filteredItems.map((item, idx) => (
                                <motion.div 
                                    key={item._id}
                                    layout
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ delay: idx * 0.03 }}
                                    className="group relative bg-white/[0.03] hover:bg-white/[0.07] p-5 rounded-[2rem] border border-white/5 transition-all flex items-center gap-5"
                                >
                                    <div className={`p-4 rounded-2xl ${item.itemType === 'login' ? 'bg-indigo-600/10 text-indigo-400' : item.itemType === 'card' ? 'bg-pink-600/10 text-pink-400' : 'bg-emerald-600/10 text-emerald-400'} border border-white/5`}>
                                        {item.itemType === 'login' ? <Key size={24} /> : item.itemType === 'card' ? <CreditCard size={24} /> : <FileText size={24} />}
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-3 mb-1">
                                            <h3 className="text-base font-bold text-white truncate">{item.name}</h3>
                                            <span className="text-[9px] bg-white/5 px-2 py-0.5 rounded-full text-indigo-400 font-black border border-white/5 uppercase tracking-tighter">{item.itemType}</span>
                                        </div>
                                        <div className="flex items-center gap-3 text-xs text-gray-500">
                                            <span className="truncate">{item.username || 'No user'}</span>
                                            {item.url && <><span className="w-1 h-1 bg-gray-700 rounded-full shrink-0"></span><span className="truncate opacity-50">{item.url}</span></>}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <div className="flex items-center bg-black/40 border border-white/5 rounded-2xl p-1 shadow-inner">
                                            <button 
                                                onClick={() => handleCopy(item.password, item._id)}
                                                className={`p-3 rounded-xl transition-all ${copiedId === item._id ? 'bg-green-600/20 text-green-400' : 'hover:bg-white/10 text-gray-500 hover:text-white'}`}
                                            >
                                                {copiedId === item._id ? <Check size={18} /> : <Copy size={18} />}
                                            </button>
                                            <button 
                                                onClick={() => toggleShow(item._id)}
                                                className={`p-3 rounded-xl transition-all hover:bg-white/10 ${showPlain[item._id] ? 'text-indigo-400' : 'text-gray-500'}`}
                                            >
                                                {showPlain[item._id] ? <EyeOff size={18} /> : <Eye size={18} />}
                                            </button>
                                        </div>
                                        
                                        <div className="hidden sm:flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                                            <button 
                                                onClick={() => handleEdit(item)}
                                                className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl text-gray-500 hover:text-white transition-all border border-white/5"
                                            >
                                                <Edit3 size={18} />
                                            </button>
                                            <button 
                                                onClick={() => removeItem(item._id)}
                                                className="p-3 bg-red-500/10 hover:bg-red-500/20 rounded-2xl text-red-400 transition-all border border-red-500/10"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </AnimatePresence>
                </div>
            </main>

            {/* Modal for Add/Edit */}
            <AnimatePresence>
                {isAdding && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={() => setIsAdding(false)}
                            className="absolute inset-0 bg-[#020617]/90 backdrop-blur-md"
                        ></motion.div>
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9, y: 40 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 40 }}
                            className="bg-[#0f172a] w-full max-w-2xl rounded-[3rem] p-8 lg:p-12 border border-white/5 shadow-[0_32px_100px_rgba(0,0,0,0.8)] relative z-10 overflow-y-auto max-h-[90vh] custom-scrollbar"
                        >
                            <div className="flex justify-between items-start mb-10">
                                <div>
                                    <h2 className="text-3xl font-bold text-white mb-2">{editingItem ? 'Update Credentials' : 'Secure New Secret'}</h2>
                                    <p className="text-indigo-400/60 text-xs font-bold uppercase tracking-widest">Client-Side AES-256 Encryption Active</p>
                                </div>
                                <button onClick={() => setIsAdding(false)} className="p-2 hover:bg-white/5 rounded-full text-gray-500 transition-colors">
                                    <Plus className="rotate-45" size={24} />
                                </button>
                            </div>

                            <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Category</label>
                                        <select 
                                            className="w-full bg-black/20 border border-white/10 rounded-2xl p-4 text-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 outline-none appearance-none font-bold"
                                            value={formData.itemType}
                                            onChange={(e) => setFormData({...formData, itemType: e.target.value})}
                                        >
                                            <option value="login">🔐 Login Account</option>
                                            <option value="card">💳 Credit Card</option>
                                            <option value="note">📝 Secure Note</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Title</label>
                                        <input 
                                            required placeholder="e.g. Personal Dropbox"
                                            className="w-full bg-black/20 border border-white/10 rounded-2xl p-4 text-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 outline-none font-medium"
                                            value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Username / ID</label>
                                        <input 
                                            placeholder="User or email"
                                            className="w-full bg-black/20 border border-white/10 rounded-2xl p-4 text-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 outline-none font-medium"
                                            value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div className="space-y-2">
                                        <div className="flex justify-between items-center ml-1">
                                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Secret Password</label>
                                            <button 
                                                type="button" 
                                                onClick={() => setShowGenerator(!showGenerator)}
                                                className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 uppercase underline underline-offset-4"
                                            >
                                                {showGenerator ? 'Hide Generator' : 'Magic Fill'}
                                            </button>
                                        </div>
                                        
                                        {showGenerator ? (
                                            <PasswordGenerator onGenerate={(val) => setFormData({...formData, password: val})} />
                                        ) : (
                                            <input 
                                                placeholder="••••••••" type="password"
                                                className="w-full bg-black/20 border border-white/10 rounded-2xl p-4 text-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 outline-none font-medium tracking-[0.2em]"
                                                value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})}
                                            />
                                        )}
                                        
                                        {formData.password && (
                                            <div className="px-1 space-y-2">
                                                <div className="flex gap-1 h-1">
                                                    {[1, 2, 3, 4, 5].map(i => (
                                                        <div key={i} className={`flex-1 rounded-full ${i <= strength.score ? 'bg-indigo-500' : 'bg-white/5'}`}></div>
                                                    ))}
                                                </div>
                                                <div className="flex justify-between text-[8px] font-bold text-indigo-400/50 uppercase">
                                                    <span>Strength</span>
                                                    <span className="text-indigo-400">{strength.label}</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">URL / Website</label>
                                        <input 
                                            placeholder="https://..."
                                            className="w-full bg-black/20 border border-white/10 rounded-2xl p-4 text-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 outline-none font-medium opacity-50 focus:opacity-100 transition-opacity"
                                            value={formData.url} onChange={(e) => setFormData({...formData, url: e.target.value})}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Encrypted Notes</label>
                                        <textarea 
                                            placeholder="..." rows={2}
                                            className="w-full bg-black/20 border border-white/10 rounded-2xl p-4 text-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 outline-none resize-none font-medium"
                                            value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})}
                                        ></textarea>
                                    </div>
                                </div>

                                <div className="md:col-span-2 flex gap-4 pt-6">
                                    <button 
                                        type="button" onClick={() => setIsAdding(false)}
                                        className="flex-1 px-8 py-5 rounded-[1.5rem] bg-white/5 hover:bg-white/10 text-white font-bold transition-all"
                                    >Discard</button>
                                    <button 
                                        type="submit"
                                        className="flex-[2] bg-indigo-600 hover:bg-indigo-500 px-8 py-5 rounded-[1.5rem] text-white font-black shadow-2xl shadow-indigo-600/30 transition-all active:scale-95"
                                    >{editingItem ? 'Confirm Changes' : 'Seal & Secure'}</button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Dashboard;
