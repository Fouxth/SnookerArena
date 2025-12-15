import React from 'react';
import { Trophy, X, TrendingUp, TrendingDown, Coins } from 'lucide-react';

export const WinnerModal = ({ winner, onClose, t }) => (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-[80] flex items-center justify-center p-4 animate-fade-in">
        <div className="relative w-full max-w-sm text-center transform scale-100">
            <div className="absolute -top-20 left-0 w-full text-center pointer-events-none">
                <Trophy size={64} className="text-yellow-400 mx-auto animate-bounce drop-shadow-[0_0_15px_rgba(234,179,8,0.8)]" />
            </div>
            <div className="bg-gradient-to-b from-slate-800 to-slate-900 border-2 border-yellow-500/50 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20"></div>
                <div className="text-yellow-400 font-black text-3xl mb-2 tracking-widest uppercase drop-shadow-lg relative z-10 text-shadow">
                    {t('winnerTitle')}
                </div>
                <div className="text-white text-sm mb-6 font-medium opacity-80 relative z-10">{t('congratulations')}</div>

                <div className="relative w-32 h-32 mx-auto mb-6 z-10">
                    <div className="absolute inset-0 bg-yellow-500/20 rounded-full animate-ping"></div>
                    <img
                        src={winner.avatar}
                        className="relative w-full h-full rounded-full border-4 border-yellow-400 bg-slate-800 object-cover shadow-[0_0_30px_rgba(234,179,8,0.4)]"
                        alt={winner.name}
                    />
                </div>

                <h2 className="text-2xl font-bold text-white mb-2 relative z-10">{winner.name}</h2>
                <div className="text-slate-400 text-sm mb-4 relative z-10">
                    {t('finalScore')}: <span className="text-white font-bold">{winner.score}</span>
                </div>

                {/* User's Bet Info */}
                {winner.userBet && (
                    <div className="relative z-10 mb-6 p-4 bg-slate-900/60 rounded-xl border border-slate-700">
                        <div className="text-sm text-slate-400 mb-2">การเดิมพันของคุณ</div>
                        <div className="flex items-center justify-center gap-2 mb-2">
                            <span className={`px-3 py-1 rounded-full text-sm font-bold ${winner.userBet.status === 'WON' ? 'bg-green-500/20 text-green-400 border border-green-500/50' : 'bg-red-500/20 text-red-400 border border-red-500/50'}`}>
                                {winner.userBet.status === 'WON' ? '🎉 ชนะ!' : '😢 แพ้'}
                            </span>
                        </div>
                        <div className="space-y-1 text-sm">
                            <div className="flex justify-between">
                                <span className="text-slate-400">แทง:</span>
                                <span className="text-white font-medium">{winner.userBet.sideName}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400">ราคา:</span>
                                <span className={`font-medium ${winner.userBet.isFav ? 'text-blue-400' : 'text-orange-400'}`}>
                                    {winner.userBet.isFav ? 'ต่อ' : 'รอง'} {winner.userBet.odds}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400">เดิมพัน:</span>
                                <span className="text-yellow-400 font-medium">{winner.userBet.stakeCoins.toLocaleString()} 🪙</span>
                            </div>
                            {winner.userBet.status === 'WON' && (
                                <div className="flex justify-between pt-2 border-t border-slate-700 mt-2">
                                    <span className="text-green-400 font-bold">ได้รับ:</span>
                                    <span className="text-green-400 font-bold">+{Math.floor(winner.userBet.winnings + winner.userBet.stakeCoins).toLocaleString()} 🪙</span>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <button
                    onClick={onClose}
                    className="relative z-10 bg-yellow-500 hover:bg-yellow-400 text-black font-bold py-2 px-8 rounded-full shadow-lg shadow-yellow-500/30 transition transform hover:scale-105"
                >
                    {t('ok')}
                </button>
            </div>
        </div>
    </div>
);

