import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Play, StopCircle, Trophy, Users, RefreshCw, TrendingUp, Coins, Zap, CheckCircle2 } from 'lucide-react';
import API from '../api.js';

export const MatchRoomView = ({ match, onBack, onOpenBet, betEntries, userBalance, t }) => {
    const [showVideo, setShowVideo] = useState(false);
    const [matchStats, setMatchStats] = useState(null);
    const [showQuickBet, setShowQuickBet] = useState(null); // { side, amount }
    const [videoKey, setVideoKey] = useState(0); // Key for refreshing iframe
    const refreshIntervalRef = useRef(null);

    // Filter bet entries for this match only
    const matchBets = betEntries.filter(bet => bet.matchId === match.id);

    useEffect(() => {
        loadMatchStats();
    }, [match.id]);

    // Auto-refresh live stream every 5 minutes to stay synced with live
    useEffect(() => {
        if (showVideo && match.liveUrl) {
            refreshIntervalRef.current = setInterval(() => {
                setVideoKey(prev => prev + 1);
            }, 5 * 60 * 1000); // Refresh every 5 minutes
        }

        return () => {
            if (refreshIntervalRef.current) {
                clearInterval(refreshIntervalRef.current);
            }
        };
    }, [showVideo, match.liveUrl]);

    const loadMatchStats = async () => {
        try {
            const stats = await API.getMatchStatistics(match.id);
            setMatchStats(stats);
        } catch (error) {
            console.error('Error loading match stats:', error);
        }
    };

    const getEmbedUrl = (url) => {
        if (!url) return '';
        let videoId = '';
        if (url.includes('youtube.com/watch?v=')) {
            videoId = url.split('v=')[1].split('&')[0];
        } else if (url.includes('youtu.be/')) {
            videoId = url.split('youtu.be/')[1].split('?')[0];
        }
        return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&controls=0&disablekb=1&modestbranding=1&rel=0&showinfo=0&iv_load_policy=3`;
    };

    const handleQuickBet = (side, amount) => {
        const playerName = side === 'P1' ? match.player1Name : match.player2Name;
        setShowQuickBet({ side, amount, playerName });
    };

    const confirmQuickBet = () => {
        if (showQuickBet) {
            onOpenBet({
                matchId: match.id,
                side: showQuickBet.side,
                playerName: showQuickBet.playerName,
                priceFraction: match.priceFraction,
                favSide: match.favSide,
                quickAmount: showQuickBet.amount
            });
            setShowQuickBet(null);
        }
    };

    return (
        <div className="animate-fade-in grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Quick Bet Confirmation Dialog */}
            {/* Quick Bet Confirmation Dialog */}
            {showQuickBet && (
                <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in" onClick={() => setShowQuickBet(null)}>
                    <div
                        className="relative w-full max-w-sm rounded-[2rem] p-0.5 bg-gradient-to-br from-green-400 via-emerald-500 to-green-900 shadow-[0_0_50px_-12px_rgba(16,185,129,0.5)] animate-scale-in"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="bg-[#0f172a] rounded-[1.8rem] p-6 relative overflow-hidden">
                            {/* Background Effects */}
                            <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/20 blur-[60px] rounded-full pointer-events-none"></div>
                            <div className="absolute bottom-0 left-0 w-32 h-32 bg-emerald-500/10 blur-[60px] rounded-full pointer-events-none"></div>

                            {/* Header */}
                            <div className="text-center relative z-10 mb-6">
                                <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-green-500/10 flex items-center justify-center border border-green-500/20 shadow-[0_0_15px_-3px_rgba(34,197,94,0.3)] animate-bounce-slow">
                                    <Zap size={32} className="text-green-400 drop-shadow-md" fill="currentColor" />
                                </div>
                                <h3 className="text-2xl font-black text-white italic uppercase tracking-wider drop-shadow-lg">
                                    ยืนยันการแทง
                                </h3>
                                <div className="text-xs text-green-400 font-bold uppercase tracking-[0.2em] mt-1 opacity-80">Confirm Bet</div>
                            </div>

                            {/* Bet Details Card */}
                            <div className="bg-slate-900/80 border border-white/5 rounded-xl p-5 mb-6 relative overflow-hidden backdrop-blur-sm">
                                <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-green-500/50 to-transparent"></div>

                                <div className="flex justify-between items-end mb-4 border-b border-white/5 pb-4">
                                    <div>
                                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">แทงฝั่ง (Side)</div>
                                        <div className="text-lg font-bold text-white line-clamp-1">{showQuickBet.playerName}</div>
                                    </div>
                                    <div className="text-[10px] px-2 py-0.5 rounded font-bold uppercase bg-slate-800 border border-slate-700 text-slate-400">
                                        {showQuickBet.side === 'P1' ? 'PLAYER 1' : 'PLAYER 2'}
                                    </div>
                                </div>

                                <div>
                                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">จำนวนเหรียญ (Amount)</div>
                                    <div className="flex items-baseline gap-2">
                                        <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-300 to-emerald-500 drop-shadow-sm">
                                            {showQuickBet.amount.toLocaleString()}
                                        </div>
                                        <div className="text-xs text-green-500/70 font-bold uppercase">Coins</div>
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="grid grid-cols-2 gap-3 relative z-10">
                                <button
                                    onClick={() => setShowQuickBet(null)}
                                    className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl font-bold transition border border-white/5 hover:border-white/10"
                                >
                                    ยกเลิก
                                </button>
                                <button
                                    onClick={confirmQuickBet}
                                    className="relative group px-4 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white rounded-xl font-bold transition shadow-lg shadow-green-900/40 overflow-hidden"
                                >
                                    <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                                    <span className="relative flex items-center justify-center gap-2">
                                        <CheckCircle2 size={16} />
                                        ยืนยัน
                                    </span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Main Column */}
            <div className="lg:col-span-8 space-y-6">
                {/* Header & Stream */}
                <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
                    <div className="p-4 flex justify-between items-center border-b border-slate-700/50 bg-slate-900/50">
                        <button onClick={onBack} className="text-slate-400 hover:text-white flex items-center gap-2 text-sm font-bold transition">
                            <ArrowLeft size={16} /> {t('back')}
                        </button>
                        <div className="flex items-center gap-3">
                            {match.status === 'LIVE' && (
                                <div className="flex items-center gap-1.5 px-2 py-1 bg-red-500/10 rounded border border-red-500/20">
                                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></span>
                                    <span className="text-[10px] font-bold text-red-500">{t('live')}</span>
                                </div>
                            )}
                            {match.liveUrl && (
                                <button
                                    onClick={() => setShowVideo(!showVideo)}
                                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition ${showVideo ? 'bg-slate-700 text-slate-300' : 'bg-red-600 text-white hover:bg-red-500 shadow-lg shadow-red-900/30'}`}
                                >
                                    {showVideo ? <StopCircle size={14} /> : <Play size={14} />}
                                    {showVideo ? t('stopStream') : t('watchLive')}
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Video Player */}
                    {showVideo && match.liveUrl && (
                        <div className="w-full bg-black aspect-video relative group animate-slide-down overflow-hidden">
                            <iframe
                                key={videoKey}
                                src={getEmbedUrl(match.liveUrl)}
                                className="absolute inset-0 w-full h-full"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            ></iframe>
                            {/* Overlay to block all interactions and hide YouTube branding */}
                            <div className="absolute inset-0 z-10 pointer-events-auto" style={{ cursor: 'default' }}></div>
                            {/* Bottom overlay to hide YouTube logo and controls */}
                            <div className="absolute bottom-0 left-0 right-0 h-14 bg-gradient-to-t from-black via-black/80 to-transparent z-20"></div>
                            {/* Top overlay to hide info bar */}
                            <div className="absolute top-0 left-0 right-0 h-12 bg-gradient-to-b from-black via-black/60 to-transparent z-20"></div>
                        </div>
                    )}

                    {/* Scoreboard */}
                    <div className="p-8 relative overflow-hidden">
                        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-800/50 to-slate-900"></div>

                        <div className="flex justify-between items-center relative z-10 max-w-lg mx-auto">
                            {/* P1 */}
                            <div className="text-center">
                                <div className="relative w-20 h-20 mx-auto mb-3">
                                    <div className={`absolute inset-0 rounded-full blur-md opacity-50 ${match.favSide === 'P1' ? 'bg-red-500' : 'bg-blue-500'}`}></div>
                                    <img src={match.player1Avatar} className="relative w-full h-full rounded-full border-4 border-slate-700 object-cover bg-slate-800" alt={match.player1Name} />
                                    <div className={`absolute -bottom-2 inset-x-0 mx-auto w-fit px-2 py-0.5 text-[9px] font-bold text-white rounded ${match.favSide === 'P1' ? 'bg-red-600' : 'bg-blue-600'}`}>
                                        {match.favSide === 'P1' ? t('favorite') : t('underdog')}
                                    </div>
                                </div>
                                <div className="font-bold text-sm truncate max-w-[100px] mx-auto" title={match.player1Name}>{match.player1Name}</div>
                            </div>

                            {/* Current Game Display */}
                            <div className="text-center px-4">
                                <div className="text-5xl md:text-6xl font-black text-slate-200 tracking-widest drop-shadow-2xl">
                                    เกมส์ที่ {match.scorePlayer1 || 1}
                                </div>
                                <div className="text-xs text-slate-500 mt-2 font-mono bg-slate-900/50 px-3 py-1 rounded-full border border-slate-700 inline-block">
                                    แข่งขันทั้งหมด {match.totalGames || 9} เกมส์
                                </div>
                            </div>

                            {/* P2 */}
                            <div className="text-center">
                                <div className="relative w-20 h-20 mx-auto mb-3">
                                    <div className={`absolute inset-0 rounded-full blur-md opacity-50 ${match.favSide === 'P2' ? 'bg-red-500' : 'bg-blue-500'}`}></div>
                                    <img src={match.player2Avatar} className="relative w-full h-full rounded-full border-4 border-slate-700 object-cover bg-slate-800" alt={match.player2Name} />
                                    <div className={`absolute -bottom-2 inset-x-0 mx-auto w-fit px-2 py-0.5 text-[9px] font-bold text-white rounded ${match.favSide === 'P2' ? 'bg-red-600' : 'bg-blue-600'}`}>
                                        {match.favSide === 'P2' ? t('favorite') : t('underdog')}
                                    </div>
                                </div>
                                <div className="font-bold text-sm truncate max-w-[100px] mx-auto" title={match.player2Name}>{match.player2Name}</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Match Statistics */}
                {/* Match Statistics */}
                {matchStats && (
                    <div className="mb-6 animate-fade-in">
                        {/* Percentage Tube Bar */}
                        <div className="relative w-full h-11 bg-slate-900 rounded-full overflow-hidden flex border-2 border-slate-700/50 shadow-lg ring-1 ring-white/5">
                            {/* P1 Bar */}
                            <div
                                style={{ width: `${matchStats.p1Percentage === 0 && matchStats.p2Percentage === 0 ? 50 : matchStats.p1Percentage}%` }}
                                className={`
                                    relative flex items-center justify-start px-4 transition-all duration-700 ease-out group
                                    ${match.favSide === 'P1'
                                        ? 'bg-gradient-to-r from-red-900 via-red-600 to-red-500'
                                        : 'bg-gradient-to-r from-blue-900 via-blue-600 to-blue-500'
                                    }
                                `}
                            >
                                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20 mix-blend-overlay"></div>
                                <div className="relative z-10 flex items-center gap-2">
                                    <span className="text-xl font-black text-white drop-shadow-md">{matchStats.p1Percentage}%</span>
                                    <span className="text-[10px] font-bold text-white/80 uppercase tracking-wider truncate max-w-[100px] border-l border-white/20 pl-2">
                                        {match.player1Name}
                                    </span>
                                </div>
                                {/* Shine effect */}
                                <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent opacity-50"></div>
                            </div>

                            {/* Divider */}
                            <div className="w-0.5 bg-slate-900 relative z-20"></div>

                            {/* P2 Bar */}
                            <div
                                style={{ width: `${matchStats.p1Percentage === 0 && matchStats.p2Percentage === 0 ? 50 : matchStats.p2Percentage}%` }}
                                className={`
                                    relative flex-1 flex items-center justify-end px-4 transition-all duration-700 ease-out group
                                    ${match.favSide === 'P2'
                                        ? 'bg-gradient-to-l from-red-900 via-red-600 to-red-500'
                                        : 'bg-gradient-to-l from-blue-900 via-blue-600 to-blue-500'
                                    }
                                `}
                            >
                                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20 mix-blend-overlay"></div>
                                <div className="relative z-10 flex items-center gap-2 flex-row-reverse">
                                    <span className="text-xl font-black text-white drop-shadow-md">{matchStats.p2Percentage}%</span>
                                    <span className="text-[10px] font-bold text-white/80 uppercase tracking-wider truncate max-w-[100px] border-r border-white/20 pr-2">
                                        {match.player2Name}
                                    </span>
                                </div>
                                {/* Shine effect */}
                                <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent opacity-50"></div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Betting Panel or Winner */}
                {match.status === 'ENDED' ? (
                    <WinnerCard match={match} t={t} />
                ) : (
                    <BettingPanel
                        match={match}
                        onOpenBet={onOpenBet}
                        onQuickBet={handleQuickBet}
                        userBalance={userBalance}
                        t={t}
                    />
                )}
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-4 space-y-6">
                <div className="glass-panel rounded-xl p-5 border-t-4 border-yellow-500">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center border border-slate-600">
                            <Users className="text-slate-400" />
                        </div>
                        <div>
                            <div className="text-xs text-slate-400">{t('yourRank')}</div>
                            <div className="font-bold text-white text-lg">Silver Supporter</div>
                        </div>
                    </div>
                </div>

                <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden flex flex-col h-[400px]">
                    <div className="p-3 bg-slate-900/50 border-b border-slate-700 font-bold text-sm flex items-center gap-2">
                        <RefreshCw size={14} /> ประวัติการแทงในแมตช์นี้
                    </div>
                    <div className="flex-1 overflow-y-auto p-2 space-y-2">
                        {matchBets.length === 0 ? (
                            <div className="text-center text-slate-600 text-xs mt-10">ยังไม่มีการแทงในแมตช์นี้</div>
                        ) : (
                            matchBets.map((bet) => {
                                const playerName = bet.side === 'P1' ? match.player1Name : match.player2Name;
                                const isFav = bet.favSideAtBet === bet.side;
                                const statusColor = bet.status === 'WON' ? 'text-green-400' :
                                    bet.status === 'LOST' ? 'text-red-400' :
                                        'text-yellow-400';
                                const statusText = bet.status === 'WON' ? 'ชนะ' :
                                    bet.status === 'LOST' ? 'แพ้' :
                                        'รอผล';

                                return (
                                    <div key={bet.id} className="bg-slate-700/30 p-3 rounded border border-slate-700/50">
                                        <div className="flex justify-between items-start mb-2">
                                            <div className="flex-1">
                                                <div className="text-slate-200 font-bold text-sm mb-1 flex items-center gap-2">
                                                    <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${isFav ? 'bg-red-500' : 'bg-blue-500'} text-white`}>
                                                        {isFav ? 'ต่อ' : 'รอง'}
                                                    </span>
                                                    <span className="line-clamp-1">{playerName}</span>
                                                </div>
                                                <div className="text-[10px] text-slate-400 space-y-0.5">
                                                    <div>ราคา: <span className="text-yellow-400 font-mono">{bet.priceFractionSnapshot}</span></div>
                                                    <div>เวลา: {new Date(bet.createdAt).toLocaleTimeString('th-TH')}</div>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-red-400 font-mono font-bold text-sm">-{bet.stakeCoins}</div>
                                                {bet.status === 'WON' && (
                                                    <div className="text-green-400 font-mono font-bold text-xs">+{bet.rewardPointsAwarded} เหรียญ</div>
                                                )}
                                            </div>
                                        </div>
                                        <div className={`text-[10px] font-bold ${statusColor} text-center py-1 px-2 rounded bg-slate-900/50`}>
                                            {statusText}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const WinnerCard = ({ match, t }) => {
    const winnerName = match.winnerSide === 'P1' ? match.player1Name : match.player2Name;
    const winnerAvatar = match.winnerSide === 'P1' ? match.player1Avatar : match.player2Avatar;

    return (
        <div className="bg-slate-800 rounded-xl p-8 border-2 border-yellow-500/50 text-center shadow-lg shadow-yellow-500/10 relative overflow-hidden animate-fade-in">
            <div className="absolute top-0 left-0 w-full h-1 bg-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.8)]"></div>
            <Trophy size={48} className="text-yellow-400 mx-auto mb-4 animate-bounce" />
            <h3 className="text-2xl font-black text-white mb-1 uppercase tracking-wide">{t('winner')}!</h3>
            <div className="text-yellow-400 font-bold text-xl mb-6">{winnerName}</div>
            <div className="relative w-24 h-24 mx-auto">
                <div className="absolute inset-0 bg-yellow-500/20 rounded-full animate-ping"></div>
                <img src={winnerAvatar} className="relative w-full h-full rounded-full border-4 border-yellow-400 shadow-xl bg-slate-900 object-cover" alt={winnerName} />
            </div>
        </div>
    );
};

const BettingPanel = ({ match, onOpenBet, onQuickBet, userBalance, t }) => (
    <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden relative">
        {match.bettingLocked && (
            <div className="absolute inset-0 bg-slate-900/90 z-20 flex items-center justify-center backdrop-blur-sm">
                <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2">
                    <Trophy size={14} className="text-red-400" /> {t('lockBetting')}
                </div>
            </div>
        )}

        <div className="flex justify-between items-center px-4 py-3 bg-slate-900/50 border-b border-slate-700/50">
            <div className="flex items-center gap-2">
                <Trophy size={14} className="text-green-400" />
                <span className="text-sm font-bold text-white">{t('betNow')}</span>
            </div>
            <div className="text-xs text-yellow-400 font-mono font-bold">{match.priceFraction}</div>
        </div>

        <div className="p-3 grid grid-cols-2 gap-3 bg-slate-900">
            <BetButton
                name={match.player1Name}
                side="P1"
                isFavorite={match.favSide === 'P1'}
                onClick={() => onOpenBet({ matchId: match.id, side: 'P1', playerName: match.player1Name, priceFraction: match.priceFraction, favSide: match.favSide })}
                onQuickBet={onQuickBet}
                userBalance={userBalance}
                t={t}
            />
            <BetButton
                name={match.player2Name}
                side="P2"
                isFavorite={match.favSide === 'P2'}
                onClick={() => onOpenBet({ matchId: match.id, side: 'P2', playerName: match.player2Name, priceFraction: match.priceFraction, favSide: match.favSide })}
                onQuickBet={onQuickBet}
                userBalance={userBalance}
                t={t}
            />
        </div>
    </div>
);

const BetButton = ({ name, side, isFavorite, onClick, onQuickBet, userBalance, t }) => {
    const [showBetPopup, setShowBetPopup] = useState(false);

    return (
        <>
            <button
                onClick={() => setShowBetPopup(true)}
                className={`w-full relative group overflow-hidden rounded-xl p-3 flex flex-col items-center transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] border
      ${isFavorite
                        ? 'bg-gradient-to-br from-red-900/20 to-red-900/5 border-red-500/30 hover:border-red-500/60'
                        : 'bg-gradient-to-br from-blue-900/20 to-blue-900/5 border-blue-500/30 hover:border-blue-500/60'
                    }`}
            >
                <div className="text-sm font-bold text-white mb-1.5 text-center z-10 line-clamp-2">{name}</div>
                <div className="flex items-center gap-2 bg-slate-900/80 px-3 py-1 rounded-full border border-white/10 backdrop-blur-md z-10">
                    <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${isFavorite ? 'bg-red-500 text-white' : 'bg-blue-500 text-white'}`}>
                        {isFavorite ? t('favorite') : t('underdog')}
                    </span>
                </div>
            </button>

            {/* Bet Popup */}
            {showBetPopup && (
                <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in" onClick={() => setShowBetPopup(false)}>
                    <div
                        className={`
                            relative w-full max-w-sm rounded-[2rem] p-0.5 
                            bg-gradient-to-br ${isFavorite ? 'from-red-500 via-orange-500 to-red-900' : 'from-blue-500 via-cyan-500 to-blue-900'}
                            shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)] animate-scale-in
                            hover:shadow-[0_0_70px_-12px_rgba(255,255,255,0.1)] transition-shadow duration-500
                        `}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="bg-[#0f172a] rounded-[1.8rem] p-6 h-full relative overflow-hidden">
                            {/* Background Glow */}
                            <div className={`absolute -top-20 -left-20 w-60 h-60 rounded-full blur-[80px] opacity-20 ${isFavorite ? 'bg-red-500' : 'bg-blue-500'} pointer-events-none`}></div>

                            {/* Header */}
                            <div className="text-center relative z-10 mb-6">
                                <h3 className="text-2xl font-black text-white italic uppercase tracking-wider drop-shadow-lg">
                                    ลงเดิมพัน
                                </h3>
                                <div className="h-1 w-12 mx-auto mt-2 rounded-full bg-slate-700"></div>
                            </div>

                            {/* Player Card */}
                            <div className={`
                                relative overflow-hidden rounded-xl p-4 mb-6 border border-white/5 shadow-inner
                                bg-gradient-to-br ${isFavorite ? 'from-red-900/40 via-red-900/10 to-black' : 'from-blue-900/40 via-blue-900/10 to-black'}
                            `}>
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">เดิมพันฝั่ง</span>
                                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase border shadow-[0_0_10px_-3px_currentColor] ${isFavorite ? 'bg-red-500/20 border-red-500 text-red-400' : 'bg-blue-500/20 border-blue-500 text-blue-400'}`}>
                                        {isFavorite ? t('favorite') : t('underdog')}
                                    </span>
                                </div>
                                <div className="text-xl font-bold text-white mb-1 truncate drop-shadow-md">{name}</div>
                                <div className="flex items-center gap-2 text-xs text-slate-400">
                                    <div className={`w-2 h-2 rounded-full ${isFavorite ? 'bg-red-500' : 'bg-blue-500'} animate-pulse`}></div>
                                    <span className="font-mono opacity-60">SIDE: {side}</span>
                                </div>
                            </div>

                            {/* Quick Bet Options */}
                            <div className="mb-6">
                                <div className="flex items-center justify-between text-xs text-slate-400 font-bold uppercase tracking-wider mb-3 px-1">
                                    <span className="flex items-center gap-1"><Zap size={14} className="text-yellow-400" /> เดิมพันด่วน</span>
                                    <span className="text-[10px] opacity-50">Quick Bet</span>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    {[100, 500, 1000, 'All'].map((amount) => (
                                        <button
                                            key={amount}
                                            onClick={() => {
                                                const betAmount = amount === 'All' ? userBalance : amount;
                                                onQuickBet(side, betAmount);
                                                setShowBetPopup(false);
                                            }}
                                            className={`
                                                relative overflow-hidden group px-4 py-3 rounded-xl border border-white/5
                                                transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]
                                                ${amount === 'All'
                                                    ? 'bg-gradient-to-r from-yellow-600 via-yellow-500 to-yellow-600 text-black shadow-lg shadow-yellow-500/20 border-yellow-400/50'
                                                    : 'bg-slate-800 hover:bg-slate-700 text-white hover:border-white/20'
                                                }
                                            `}
                                        >
                                            <div className="relative z-10 flex items-center justify-center gap-1 font-black text-sm">
                                                {amount === 'All' ? (
                                                    <>
                                                        <Coins size={14} className="fill-black/20" />
                                                        ALL IN
                                                    </>
                                                ) : (
                                                    <>
                                                        <span className="text-[10px] opacity-50">$</span>
                                                        {amount.toLocaleString()}
                                                    </>
                                                )}
                                            </div>
                                            {amount !== 'All' && <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="grid grid-cols-12 gap-3">
                                <button
                                    onClick={() => setShowBetPopup(false)}
                                    className="col-span-4 px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl font-bold text-sm transition border border-white/5 hover:border-white/10"
                                >
                                    ยกเลิก
                                </button>
                                <button
                                    onClick={() => {
                                        onClick();
                                        setShowBetPopup(false);
                                    }}
                                    className={`
                                        col-span-8 px-4 py-3 rounded-xl font-bold text-sm text-white shadow-lg transition-all duration-300
                                        flex items-center justify-center gap-2 group
                                        bg-gradient-to-r ${isFavorite ? 'from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 shadow-red-500/20' : 'from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 shadow-blue-500/20'}
                                        hover:shadow-xl active:scale-[0.98] border border-white/10
                                    `}
                                >
                                    <span>ระบุจำนวนเอง</span>
                                    <div className="bg-white/20 rounded-full p-0.5 group-hover:bg-white/30 transition-colors">
                                        <ArrowLeft size={12} className="rotate-180" />
                                    </div>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};
