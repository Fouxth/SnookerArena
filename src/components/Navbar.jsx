import React, { useState } from 'react';
import { Coins, Award, Plus, Shield, Globe, Bell, User, HelpCircle, LogOut, ChevronDown } from 'lucide-react';
import { NotificationBadge } from './NotificationCenter.jsx';
import { languages } from '../api.js';

export const Navbar = ({ user, onNavigate, currentView, onOpenWallet, onOpenNotifications, onOpenProfile, unreadNotifications, uiLanguage, onSetLanguage, onLogout, t }) => {
    const [showLangDropdown, setShowLangDropdown] = useState(false);

    const currentLang = languages.find(l => l.code === uiLanguage) || languages[0];

    return (
        <nav className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 sticky top-0 z-40 shadow-xl">
            <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
                {/* Logo */}
                <div
                    className="flex items-center gap-3 cursor-pointer group"
                    onClick={() => onNavigate('lobby')}
                >
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-green-500 to-emerald-700 flex items-center justify-center border-2 border-white/20 shadow-lg group-hover:scale-110 transition-transform">
                        <div className="w-3 h-3 bg-white rounded-full shadow-inner"></div>
                    </div>
                    <span className="font-bold text-xl tracking-wide hidden sm:block">
                        Snooker<span className="text-green-400">Arena</span>
                    </span>
                </div>

                {/* Right Side */}
                <div className="flex items-center gap-3">
                    {/* Reward Points */}
                    <div className="hidden md:flex flex-col items-end">
                        <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">{t('rewardPoints')}</span>
                        <div className="flex items-center text-yellow-400 font-bold text-sm">
                            <Award size={14} className="mr-1" /> {user.rewardPoints?.toLocaleString() || 0} RP
                        </div>
                    </div>

                    {/* Coins & Wallet */}
                    <button
                        onClick={onOpenWallet}
                        className="bg-slate-800 border border-slate-700 hover:border-green-500/50 hover:bg-slate-750 rounded-full pl-4 pr-1 py-1 flex items-center gap-3 transition group"
                    >
                        <div className="flex items-center gap-1.5">
                            <Coins size={16} className="text-yellow-500 group-hover:rotate-12 transition" />
                            <span className="font-bold font-mono text-lg">{user.coins?.toLocaleString() || 0}</span>
                        </div>
                        <div className="w-7 h-7 bg-green-600 rounded-full flex items-center justify-center shadow-lg group-hover:bg-green-500 text-white">
                            <Plus size={14} strokeWidth={3} />
                        </div>
                    </button>

                    {/* Notification Bell */}
                    <button
                        onClick={onOpenNotifications}
                        className="relative p-2 rounded-lg transition text-slate-400 hover:text-white hover:bg-slate-800"
                        title="Notifications"
                    >
                        <Bell size={18} />
                        <NotificationBadge count={unreadNotifications} />
                    </button>

                    {/* Profile */}
                    <button
                        onClick={onOpenProfile}
                        className="p-2 rounded-lg transition text-slate-400 hover:text-white hover:bg-slate-800"
                        title="Profile"
                    >
                        <User size={18} />
                    </button>

                    {/* Help */}
                    <button
                        onClick={() => onNavigate('help')}
                        className={`p-2 rounded-lg transition ${currentView === 'help' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
                        title="Help & FAQ"
                    >
                        <HelpCircle size={18} />
                    </button>

                    {/* Language Dropdown */}
                    <div className="relative">
                        <button
                            onClick={() => setShowLangDropdown(!showLangDropdown)}
                            className="p-2 rounded-lg transition text-slate-400 hover:text-white hover:bg-slate-800 flex items-center gap-1"
                            title="Select Language"
                        >
                            <span className="text-lg">{currentLang.flag}</span>
                            <ChevronDown size={14} className={`transition ${showLangDropdown ? 'rotate-180' : ''}`} />
                        </button>

                        {showLangDropdown && (
                            <>
                                <div
                                    className="fixed inset-0 z-40"
                                    onClick={() => setShowLangDropdown(false)}
                                />
                                <div className="absolute right-0 top-full mt-2 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-50 min-w-[160px]">
                                    {languages.map(lang => (
                                        <button
                                            key={lang.code}
                                            onClick={() => {
                                                onSetLanguage(lang.code);
                                                setShowLangDropdown(false);
                                            }}
                                            className={`w-full px-4 py-3 flex items-center gap-3 hover:bg-slate-700 transition text-left ${uiLanguage === lang.code ? 'bg-green-600/20 text-green-400' : 'text-white'
                                                }`}
                                        >
                                            <span className="text-2xl">{lang.flag}</span>
                                            <span className="font-medium">{lang.name}</span>
                                        </button>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>

                    {/* Admin Toggle - show only for admin users */}
                    {user.role === 'admin' && (
                        <button
                            onClick={() => onNavigate(currentView === 'admin-dashboard' ? 'lobby' : 'admin-dashboard')}
                            className={`p-2 rounded-lg transition ${currentView === 'admin-dashboard' || currentView === 'admin' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-white hover:bg-slate-800'}`}
                            title="Admin Dashboard"
                        >
                            <Shield size={18} />
                        </button>
                    )}

                    {/* Logout */}
                    <button
                        onClick={onLogout}
                        className="p-2 rounded-lg transition text-slate-400 hover:text-red-400 hover:bg-slate-800"
                        title="Logout"
                    >
                        <LogOut size={18} />
                    </button>
                </div>
            </div>
        </nav>
    );
};
