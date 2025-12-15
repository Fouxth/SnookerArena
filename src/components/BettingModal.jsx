import React, { useState, useRef } from 'react';
import { Plus, Minus, X, Coins, TrendingUp, AlertTriangle } from 'lucide-react';
import { calculateOdds } from '../api.js';

export const BettingModal = ({ data, userBalance, onConfirm, onClose, t }) => {
    const [amount, setAmount] = useState(100);

    // Calculate odds
    const { profit, potentialReturn, isFavorite } = calculateOdds(
        amount,
        data.priceFraction,
        data.side,
        data.favSide
    );

    const handleConfirm = () => {
        if (amount > userBalance) {
            alert('Insufficient balance!');
            return;
        }
        if (amount <= 0) {
            alert('Please enter a valid amount!');
            return;
        }
        onConfirm(amount);
    };

    return (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-[60] flex items-center justify-center p-4 animate-fade-in">
            <div
                className="relative w-full max-w-md rounded-[2.5rem] p-0.5 bg-gradient-to-br from-indigo-500 via-purple-500 to-indigo-900 shadow-[0_0_60px_-15px_rgba(99,102,241,0.5)] animate-scale-in"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="bg-[#0f172a] rounded-[2.3rem] p-0 relative overflow-hidden h-full">
                    {/* Background Effects */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[80px] rounded-full pointer-events-none"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 blur-[80px] rounded-full pointer-events-none"></div>

                    {/* Header */}
                    <div className="p-6 pb-2 relative z-10">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="text-2xl font-black text-white italic uppercase">{t('placeBet')}</h3>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">{t('cheerFor')}</span>
                                    <span className={`text-sm px-2 py-0.5 rounded-full font-bold uppercase border shadow-[0_0_10px_-3px_currentColor] ${isFavorite ? 'bg-red-500/10 border-red-500 text-red-500' : 'bg-blue-500/10 border-blue-500 text-blue-500'}`}>
                                        {data.playerName}
                                    </span>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="w-8 h-8 rounded-full bg-slate-800/50 hover:bg-slate-700/50 text-slate-400 hover:text-white flex items-center justify-center transition border border-white/5"
                            >
                                <X size={18} />
                            </button>
                        </div>
                    </div>

                    <div className="px-6 pb-8 space-y-6 relative z-10">
                        {/* Balance Card */}
                        <div className="flex justify-between items-center text-xs font-bold bg-slate-800/50 rounded-xl p-3 border border-white/5">
                            <span className="text-slate-400 uppercase tracking-wider">กระเป๋าของคุณ</span>
                            <span className="flex items-center gap-1.5 text-yellow-400">
                                <Coins size={14} className="fill-yellow-400/20" />
                                <span className="text-sm font-mono">{userBalance.toLocaleString()}</span>
                            </span>
                        </div>

                        {/* Input Section */}
                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => setAmount(Math.max(0, amount - 100))}
                                    className="w-12 h-12 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 flex items-center justify-center transition text-slate-400 hover:text-white"
                                >
                                    <Minus size={20} />
                                </button>
                                <div className="flex-1 relative bg-slate-900 rounded-xl border-2 border-slate-700 focus-within:border-indigo-500 transition-colors overflow-hidden group">
                                    <input
                                        type="number"
                                        value={amount}
                                        onChange={(e) => setAmount(parseInt(e.target.value) || 0)}
                                        className="w-full bg-transparent py-2.5 text-center font-black text-2xl text-white outline-none z-10 relative"
                                    />
                                    <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-0 group-focus-within:opacity-100 transition-opacity"></div>
                                </div>
                                <button
                                    onClick={() => setAmount(amount + 100)}
                                    className="w-12 h-12 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 flex items-center justify-center transition text-slate-400 hover:text-white"
                                >
                                    <Plus size={20} />
                                </button>
                            </div>

                            {/* Preset Buttons */}
                            <div className="grid grid-cols-4 gap-2">
                                {[100, 500, 1000].map(v => (
                                    <button
                                        key={v}
                                        onClick={() => setAmount(v)}
                                        className="bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-500 text-xs font-bold py-2 rounded-lg text-slate-300 transition"
                                    >
                                        +{v}
                                    </button>
                                ))}
                                <button
                                    onClick={() => setAmount(userBalance)}
                                    className="bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 hover:border-indigo-500/50 text-indigo-300 hover:text-white text-xs font-bold py-2 rounded-lg transition uppercase tracking-wider"
                                >
                                    {t('allIn')}
                                </button>
                            </div>
                        </div>

                        {/* Odds Calculation */}
                        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800 via-slate-900 to-black border border-slate-700/50">
                            <div className="grid grid-cols-2 divide-x divide-slate-800">
                                <div className="p-4 flex flex-col items-center justify-center gap-1 group">
                                    <span className="text-xs text-red-400/70 uppercase font-black tracking-wider group-hover:text-red-400 transition-colors flex items-center gap-1">
                                        <AlertTriangle size={14} /> Risk (ยอดเสีย)
                                    </span>
                                    <div className="text-2xl font-black text-red-500 mt-1">
                                        -{amount.toLocaleString()}
                                    </div>
                                </div>
                                <div className="p-4 flex flex-col items-center justify-center gap-1 group">
                                    <span className="text-xs text-green-400/70 uppercase font-black tracking-wider group-hover:text-green-400 transition-colors flex items-center gap-1">
                                        <TrendingUp size={14} /> Profit (กำไร)
                                    </span>
                                    <div className="text-2xl font-black text-green-400 drop-shadow-[0_0_15px_rgba(74,222,128,0.3)] mt-1">
                                        +{profit.toLocaleString()}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Confirm Button */}
                        <button
                            onClick={handleConfirm}
                            className="w-full relative group overflow-hidden bg-gradient-to-r from-green-600 via-emerald-500 to-green-600 hover:from-green-500 hover:via-emerald-400 hover:to-green-500 text-white font-black py-4 rounded-2xl shadow-[0_10px_20px_-5px_rgba(16,185,129,0.4)] transition-all duration-300 hover:shadow-[0_15px_30px_-5px_rgba(16,185,129,0.6)] active:scale-[0.98]"
                        >
                            <span className="relative z-10 flex items-center justify-center gap-2 text-lg italic tracking-wide uppercase">
                                {t('confirmBet')} <Coins className="fill-white/20" size={20} />
                            </span>
                            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0Skew transition-transform duration-500 skew-y-12"></div>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
