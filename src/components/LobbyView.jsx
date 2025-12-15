import React, { useState, useMemo } from 'react';
import { Trophy, Flame, History, ChevronDown, ChevronUp } from 'lucide-react';

export const LobbyView = ({ matches, onEnterMatch, t }) => {
    const [filterStatus, setFilterStatus] = useState('ALL');
    const [showHistory, setShowHistory] = useState(false);

    // Filter logic - exclude ENDED matches from main list
    const activeMatches = useMemo(() => {
        let result = matches.filter(m => m.status !== 'ENDED');

        // Filter by status if LIVE selected
        if (filterStatus === 'LIVE') {
            result = result.filter(m => m.status === 'LIVE');
        }

        // Sort by status priority: LIVE > UPCOMING
        const statusPriority = { LIVE: 2, UPCOMING: 1 };
        result.sort((a, b) => statusPriority[b.status] - statusPriority[a.status]);

        return result;
    }, [matches, filterStatus]);

    // Ended matches for history
    const endedMatches = useMemo(() => {
        return matches
            .filter(m => m.status === 'ENDED')
            .sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
    }, [matches]);

    // Hot matches - top 2 matches with most bets (must have at least 1 bet)
    const hotMatches = useMemo(() => {
        return [...matches]
            .filter(m => m.betCount > 0 && m.status !== 'ENDED')
            .sort((a, b) => b.betCount - a.betCount)
            .slice(0, 2);
    }, [matches]);

    return (
        <div className="animate-fade-in">
            {/* Hero Banner */}
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-slate-700 bg-slate-800 mb-8 group h-48 md:h-64">
                <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/80 to-transparent z-10"></div>
                <img
                    src="https://images.unsplash.com/photo-1595785758383-71e653957288?q=80&w=2070&auto=format&fit=crop"
                    className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:scale-105 transition duration-700"
                    alt="Banner"
                />
                <div className="relative z-20 p-8 h-full flex flex-col justify-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-500/20 border border-yellow-500/30 text-yellow-400 text-xs font-bold mb-3 w-fit">
                        <Trophy size={12} /> SEASON 4: THE MASTER CUE
                    </div>
                    <h1 className="text-3xl md:text-4xl font-black text-white mb-2 drop-shadow-lg text-shadow">
                        {t('heroTitle')}
                    </h1>
                    <p className="text-slate-300 text-sm max-w-lg">
                        {t('heroSubtitle')}
                    </p>
                </div>
            </div>

            {/* Hot Matches Section */}
            {hotMatches.length > 0 && (
                <div className="mb-8">
                    <div className="flex items-center gap-2 mb-4">
                        <Flame size={20} className="text-orange-500" />
                        <h2 className="text-xl font-bold text-white">{t('hotMatches')}</h2>
                        <span className="px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded-full animate-pulse">
                            {hotMatches.length}
                        </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {hotMatches.map(match => (
                            <MatchCard key={match.id} match={match} onClick={() => onEnterMatch(match.id)} t={t} compact />
                        ))}
                    </div>
                </div>
            )}

            {/* Match Grid Header with Filter */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 bg-slate-800/50 border border-slate-700 rounded-xl p-4">
                <h2 className="text-xl font-bold text-white flex items-center gap-3">
                    <div className="w-1.5 h-6 bg-green-500 rounded-full"></div>
                    {t('todayMatches')}
                    <span className="text-sm text-slate-400 font-normal">
                        ({activeMatches.length} {filterStatus === 'LIVE' ? 'LIVE' : 'รายการ'})
                    </span>
                </h2>

                <button
                    onClick={() => setFilterStatus(filterStatus === 'LIVE' ? 'ALL' : 'LIVE')}
                    className={`px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 transition ${filterStatus === 'LIVE'
                        ? 'bg-red-600 text-white shadow-lg shadow-red-900/30'
                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                        }`}
                >
                    <Flame size={16} className={filterStatus === 'LIVE' ? 'animate-pulse' : ''} />
                    {filterStatus === 'LIVE' ? t('showingLiveOnly') : t('showLiveOnly')}
                </button>
            </div>

            {activeMatches.length === 0 ? (
                <div className="text-center py-16 bg-slate-800 border border-slate-700 rounded-xl">
                    <div className="text-slate-500 text-lg mb-2">{t('noMatches')}</div>
                    <div className="text-slate-600 text-sm">{t('tryDifferentFilter')}</div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                    {activeMatches.map(match => (
                        <MatchCard key={match.id} match={match} onClick={() => onEnterMatch(match.id)} t={t} />
                    ))}
                </div>
            )}

            {/* Match History Section */}
            {endedMatches.length > 0 && (
                <div className="mt-8">
                    <button
                        onClick={() => setShowHistory(!showHistory)}
                        className="w-full flex items-center justify-between p-4 bg-slate-800/50 border border-slate-700 rounded-xl hover:bg-slate-800 transition-colors"
                    >
                        <div className="flex items-center gap-3">
                            <History size={20} className="text-slate-400" />
                            <span className="text-lg font-bold text-white">ประวัติแมตช์</span>
                            <span className="px-2 py-0.5 bg-slate-600 text-slate-300 text-xs font-bold rounded-full">
                                {endedMatches.length}
                            </span>
                        </div>
                        {showHistory ? <ChevronUp className="text-slate-400" /> : <ChevronDown className="text-slate-400" />}
                    </button>

                    {showHistory && (
                        <div className="mt-4 space-y-3">
                            {endedMatches.map(match => (
                                <div
                                    key={match.id}
                                    onClick={() => onEnterMatch(match.id)}
                                    className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 cursor-pointer hover:bg-slate-800 transition-colors flex items-center justify-between"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center gap-2">
                                            <img src={match.player1Avatar} className="w-10 h-10 rounded-full border-2 border-slate-600" alt="" />
                                            <span className={`text-sm font-bold ${match.winnerSide === 'P1' ? 'text-green-400' : 'text-slate-400'}`}>
                                                {match.player1Name}
                                            </span>
                                        </div>
                                        <div className="text-slate-500 font-bold px-3">
                                            {match.scorePlayer1} - {match.scorePlayer2}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className={`text-sm font-bold ${match.winnerSide === 'P2' ? 'text-green-400' : 'text-slate-400'}`}>
                                                {match.player2Name}
                                            </span>
                                            <img src={match.player2Avatar} className="w-10 h-10 rounded-full border-2 border-slate-600" alt="" />
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Trophy size={16} className="text-yellow-500" />
                                        <span className="text-sm text-yellow-400 font-medium">
                                            {match.winnerSide === 'P1' ? match.player1Name : match.player2Name}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

const MatchCard = ({ match, onClick, t, compact = false }) => {
    const isLive = match.status === 'LIVE';
    const isEnded = match.status === 'ENDED';
    const isFavP1 = match.favSide === 'P1';

    if (compact) {
        return (
            <div
                onClick={onClick}
                className="bg-slate-800 border border-slate-700 rounded-lg p-4 cursor-pointer hover:border-red-500/50 transition-all relative"
            >
                <div className="absolute top-2 right-2 flex items-center gap-1 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded animate-pulse">
                    <span className="w-1.5 h-1.5 bg-white rounded-full"></span> {t('live')}
                </div>
                <div className="text-xs text-slate-400 mb-2">{match.tournament}</div>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <img src={match.player1Avatar} className="w-8 h-8 rounded-full" alt={match.player1Name} />
                        <span className="text-sm font-bold text-white">{match.player1Name}</span>
                    </div>
                    <span className="text-xs text-slate-500 font-bold">VS</span>
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">{match.player2Name}</span>
                        <img src={match.player2Avatar} className="w-8 h-8 rounded-full" alt={match.player2Name} />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div
            onClick={onClick}
            className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden cursor-pointer group relative hover:border-green-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-green-500/10"
        >
            {/* Status Badge */}
            {isLive && (
                <div className="absolute top-3 left-3 z-20 flex items-center gap-2 bg-red-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded shadow-lg shadow-red-900/50 animate-pulse">
                    <span className="w-1.5 h-1.5 bg-white rounded-full"></span> {t('live')}
                </div>
            )}
            {isEnded && (
                <div className="absolute top-3 left-3 z-20 bg-slate-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded shadow-lg">
                    {t('ended')}
                </div>
            )}

            <div className="p-6 relative">
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-5 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-green-500 via-slate-900 to-slate-900"></div>

                <div className="flex justify-between items-center relative z-10">
                    {/* Player 1 */}
                    <div className="flex flex-col items-center w-1/3">
                        <div className={`relative p-1 rounded-full border-2 ${isFavP1 ? 'border-red-500' : 'border-blue-500'} mb-3`}>
                            <img src={match.player1Avatar} className="w-16 h-16 rounded-full bg-slate-900 object-cover" alt={match.player1Name} />
                            {isFavP1 && <div className="absolute -bottom-2 inset-x-0 mx-auto w-fit bg-red-600 text-white text-[9px] font-bold px-1.5 rounded">{t('favorite')}</div>}
                            {!isFavP1 && <div className="absolute -bottom-2 inset-x-0 mx-auto w-fit bg-blue-600 text-white text-[9px] font-bold px-1.5 rounded">{t('underdog')}</div>}
                        </div>
                        <span className="text-sm font-bold text-white text-center leading-tight line-clamp-2">{match.player1Name}</span>
                        <span className="text-[10px] text-slate-400 mt-1 font-mono">{match.priceFraction}</span>
                    </div>

                    {/* VS */}
                    <div className="flex flex-col items-center w-1/3">
                        <span className="text-4xl font-black italic text-slate-700 group-hover:text-slate-500 transition duration-300 select-none">VS</span>
                        {!isEnded && <span className="text-xs font-bold text-green-500 mt-2 bg-green-500/10 px-2 py-0.5 rounded border border-green-500/20">{t('enterMatch')}</span>}
                    </div>

                    {/* Player 2 */}
                    <div className="flex flex-col items-center w-1/3">
                        <div className={`relative p-1 rounded-full border-2 ${!isFavP1 ? 'border-red-500' : 'border-blue-500'} mb-3`}>
                            <img src={match.player2Avatar} className="w-16 h-16 rounded-full bg-slate-900 object-cover" alt={match.player2Name} />
                            {!isFavP1 && <div className="absolute -bottom-2 inset-x-0 mx-auto w-fit bg-red-600 text-white text-[9px] font-bold px-1.5 rounded">{t('favorite')}</div>}
                            {isFavP1 && <div className="absolute -bottom-2 inset-x-0 mx-auto w-fit bg-blue-600 text-white text-[9px] font-bold px-1.5 rounded">{t('underdog')}</div>}
                        </div>
                        <span className="text-sm font-bold text-white text-center leading-tight line-clamp-2">{match.player2Name}</span>
                        <span className="text-[10px] text-slate-400 mt-1 font-mono">{match.priceFraction}</span>
                    </div>
                </div>
            </div>

            <div className="bg-slate-900/50 p-3 border-t border-slate-700/50 flex justify-between items-center">
                <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">{match.tournament}</span>
                {match.startTime && (
                    <span className="text-xs text-yellow-400 font-bold flex items-center gap-1">
                        ⏰ {match.startTime} น.
                    </span>
                )}
            </div>
        </div>
    );
};
