import React, { useState } from 'react';
import { Plus, MonitorPlay, Check, Trophy, Lock, Unlock, X, Radio, Clock } from 'lucide-react';

const ODDS_SUGGESTIONS = ["10/9", "11/9", "5/4", "11/8", "3/2", "5/3", "7/4", "2/1", "5/2", "3/1", "7/2", "4/1"];

export const AdminPanelView = ({ matches, onCreateMatch, onUpdateMatch, onAnnounceWinner, t }) => {
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showLiveOnly, setShowLiveOnly] = useState(false);
    const [newMatch, setNewMatch] = useState({
        tournament: '',
        player1Name: '',
        player1Avatar: '',
        player2Name: '',
        player2Avatar: '',
        liveUrl: '',
        priceFraction: '5/4',
        favSide: 'P1',
        totalGames: '',
        startTime: ''
    });

    const handleCreateSubmit = (e) => {
        e.preventDefault();
        if (!newMatch.player1Name || !newMatch.player2Name) {
            alert('Please enter both player names!');
            return;
        }

        onCreateMatch(newMatch);
        setNewMatch({
            ...newMatch,
            player1Name: '',
            player2Name: '',
            liveUrl: '',
            startTime: ''
        });
        setShowCreateModal(false);
    };

    // Filter matches
    const filteredMatches = showLiveOnly
        ? matches.filter(m => m.status === 'LIVE')
        : matches;

    return (
        <div className="max-w-[1200px] mx-auto">
            {/* Header */}
            <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                            <MonitorPlay size={24} />
                        </div>
                        {t('adminPanel')}
                    </h1>
                    <p className="text-slate-400 text-sm">จัดการแมตช์ทั้งหมด อัพเดทคะแนน และประกาศผู้ชนะ</p>
                </div>

                <div className="flex items-center gap-3">
                    {/* Live Only Toggle */}
                    <button
                        onClick={() => setShowLiveOnly(!showLiveOnly)}
                        className={`px-4 py-2.5 rounded-xl font-medium flex items-center gap-2 transition ${showLiveOnly
                            ? 'bg-red-600 text-white shadow-lg shadow-red-900/30'
                            : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                            }`}
                    >
                        <Radio size={16} className={showLiveOnly ? 'animate-pulse' : ''} />
                        แสดงเฉพาะ LIVE
                    </button>

                    {/* Create Match Button */}
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 text-white font-bold px-6 py-2.5 rounded-xl shadow-lg shadow-green-900/30 transition transform hover:scale-[1.02] active:scale-95 flex items-center gap-2"
                    >
                        <Plus size={20} />
                        สร้างแมตช์ใหม่
                    </button>
                </div>
            </div>

            {/* Match List */}
            <div className="mb-6">
                <h3 className="font-bold text-xl text-white flex items-center gap-2 mb-4">
                    <Trophy size={20} className="text-yellow-400" />
                    {t('manageMatches')}
                    <span className="text-sm text-slate-400 font-normal">
                        ({filteredMatches.length} / {matches.length} แมตช์)
                    </span>
                </h3>
            </div>

            <div className="space-y-4">
                {filteredMatches.length === 0 ? (
                    <div className="text-center py-12 bg-slate-800/50 rounded-xl border border-slate-700">
                        <Radio size={48} className="text-slate-500 mx-auto mb-3" />
                        <div className="text-slate-400">ไม่มีแมตช์ LIVE ในขณะนี้</div>
                    </div>
                ) : (
                    filteredMatches.map(m => (
                        <AdminMatchCard
                            key={m.id}
                            match={m}
                            onUpdate={onUpdateMatch}
                            onAnnounceWinner={onAnnounceWinner}
                            t={t}
                        />
                    ))
                )}
            </div>

            {/* Create Match Modal */}
            {showCreateModal && (
                <CreateMatchModal
                    newMatch={newMatch}
                    setNewMatch={setNewMatch}
                    onSubmit={handleCreateSubmit}
                    onClose={() => setShowCreateModal(false)}
                    t={t}
                />
            )}
        </div>
    );
};

// Create Match Modal Component
const CreateMatchModal = ({ newMatch, setNewMatch, onSubmit, onClose, t }) => (
    <>
        {/* Backdrop */}
        <div
            className="fixed inset-0 bg-black/70 z-50 animate-fade-in"
            onClick={onClose}
        />

        {/* Modal */}
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl animate-scale-in"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-slate-700">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                            <Plus size={20} className="text-green-400" />
                        </div>
                        <div>
                            <h3 className="font-bold text-lg text-white">{t('createMatch')}</h3>
                            <p className="text-xs text-slate-400">สร้างแมตช์ใหม่</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-slate-700 rounded-lg transition"
                    >
                        <X size={20} className="text-slate-400" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={onSubmit} className="p-6 space-y-4">
                    {/* Tournament */}
                    <div>
                        <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wide">
                            {t('tournamentName')}
                        </label>
                        <input
                            className="w-full bg-slate-900/50 border border-slate-600 rounded-lg p-3 text-sm text-white placeholder-slate-500 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none transition"
                            placeholder="Thailand Snooker Ranking 2025"
                            value={newMatch.tournament}
                            onChange={e => setNewMatch({ ...newMatch, tournament: e.target.value })}
                        />
                    </div>

                    {/* Players */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wide">
                                {t('player1')}
                            </label>
                            <input
                                className="w-full bg-slate-900/50 border border-slate-600 rounded-lg p-3 text-sm text-white placeholder-slate-500 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none transition"
                                placeholder="ผู้เล่น 1"
                                value={newMatch.player1Name}
                                onChange={e => setNewMatch({ ...newMatch, player1Name: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wide">
                                {t('player2')}
                            </label>
                            <input
                                className="w-full bg-slate-900/50 border border-slate-600 rounded-lg p-3 text-sm text-white placeholder-slate-500 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none transition"
                                placeholder="ผู้เล่น 2"
                                value={newMatch.player2Name}
                                onChange={e => setNewMatch({ ...newMatch, player2Name: e.target.value })}
                            />
                        </div>
                    </div>

                    {/* Player Avatars */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wide">
                                🖼️ รูปผู้เล่น 1 (URL)
                            </label>
                            <div className="flex gap-2">
                                <input
                                    className="flex-1 bg-slate-900/50 border border-slate-600 rounded-lg p-3 text-sm text-white placeholder-slate-500 focus:border-green-500 outline-none transition"
                                    placeholder="https://example.com/avatar.jpg"
                                    value={newMatch.player1Avatar}
                                    onChange={e => setNewMatch({ ...newMatch, player1Avatar: e.target.value })}
                                />
                                {newMatch.player1Avatar && (
                                    <img src={newMatch.player1Avatar} className="w-10 h-10 rounded-full object-cover border-2 border-slate-600" alt="P1" />
                                )}
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wide">
                                🖼️ รูปผู้เล่น 2 (URL)
                            </label>
                            <div className="flex gap-2">
                                <input
                                    className="flex-1 bg-slate-900/50 border border-slate-600 rounded-lg p-3 text-sm text-white placeholder-slate-500 focus:border-green-500 outline-none transition"
                                    placeholder="https://example.com/avatar.jpg"
                                    value={newMatch.player2Avatar}
                                    onChange={e => setNewMatch({ ...newMatch, player2Avatar: e.target.value })}
                                />
                                {newMatch.player2Avatar && (
                                    <img src={newMatch.player2Avatar} className="w-10 h-10 rounded-full object-cover border-2 border-slate-600" alt="P2" />
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Total Games */}
                    <div>
                        <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wide">
                            จำนวนเกมส์ทั้งหมด
                        </label>
                        <input
                            type="number"
                            className="w-full bg-slate-900/50 border border-slate-600 rounded-lg p-3 text-sm text-white focus:border-green-500 outline-none transition"
                            value={newMatch.totalGames}
                            onChange={e => setNewMatch({ ...newMatch, totalGames: parseInt(e.target.value) })}
                            min="1"
                            placeholder="0"
                        />
                        <div className="text-[10px] text-slate-400 mt-1">
                            ตัวอย่าง: 5, 7, 9, 11, 13, 17, 19, 25, 35
                        </div>
                    </div>

                    {/* Start Time */}
                    <div>
                        <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wide flex items-center gap-2">
                            <Clock size={14} className="text-yellow-400" />
                            เวลาเริ่มแข่ง
                        </label>
                        <input
                            type="time"
                            className="w-full bg-slate-900/50 border border-slate-600 rounded-lg p-3 text-sm text-white focus:border-green-500 outline-none transition"
                            value={newMatch.startTime}
                            onChange={e => setNewMatch({ ...newMatch, startTime: e.target.value })}
                        />
                        <div className="text-[10px] text-slate-400 mt-1">
                            ตัวอย่าง: 21:30 น.
                        </div>
                    </div>

                    {/* Live URL */}
                    <div>
                        <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wide">
                            {t('liveURL')}
                        </label>
                        <input
                            className="w-full bg-slate-900/50 border border-slate-600 rounded-lg p-3 text-sm text-white placeholder-slate-500 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none transition"
                            placeholder="https://youtube.com/watch?v=..."
                            value={newMatch.liveUrl}
                            onChange={e => setNewMatch({ ...newMatch, liveUrl: e.target.value })}
                        />
                    </div>

                    {/* Odds Settings */}
                    <div className="bg-slate-900/50 border border-slate-600 rounded-lg p-4">
                        <label className="block text-xs font-bold text-yellow-400 mb-3 uppercase tracking-wide">
                            {t('oddsPrice')}
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-[10px] text-slate-400 mb-1">ฝั่งต่อ</label>
                                <select
                                    className="w-full bg-slate-800 border border-slate-600 rounded-lg p-2 text-sm text-white focus:border-green-500 outline-none transition"
                                    value={newMatch.favSide}
                                    onChange={e => setNewMatch({ ...newMatch, favSide: e.target.value })}
                                >
                                    <option value="P1">
                                        {newMatch.player1Name || 'ผู้เล่น 1'} ({t('favorite')})
                                    </option>
                                    <option value="P2">
                                        {newMatch.player2Name || 'ผู้เล่น 2'} ({t('favorite')})
                                    </option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] text-slate-400 mb-1">ราคา</label>
                                <input
                                    list="odds-list"
                                    className="w-full bg-slate-800 border border-slate-600 rounded-lg p-2 text-sm text-white text-center focus:border-green-500 outline-none transition font-mono"
                                    value={newMatch.priceFraction}
                                    onChange={e => setNewMatch({ ...newMatch, priceFraction: e.target.value })}
                                />
                                <datalist id="odds-list">
                                    {ODDS_SUGGESTIONS.map(odd => (
                                        <option key={odd} value={odd} />
                                    ))}
                                </datalist>
                            </div>
                        </div>
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 rounded-xl transition"
                        >
                            ยกเลิก
                        </button>
                        <button
                            type="submit"
                            className="flex-1 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 text-white font-bold py-3 rounded-xl shadow-lg shadow-green-900/30 transition flex items-center justify-center gap-2"
                        >
                            <Plus size={18} />
                            {t('createButton')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </>
);

// Toast Component
const Toast = ({ message, type, onClose }) => {
    React.useEffect(() => {
        const timer = setTimeout(onClose, 3000);
        return () => clearTimeout(timer);
    }, [onClose]);

    const bgColor = type === 'success'
        ? 'bg-green-600'
        : type === 'error'
            ? 'bg-red-600'
            : 'bg-blue-600';

    return (
        <div className={`fixed bottom-4 right-4 z-50 ${bgColor} text-white px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-slide-in-right`}>
            {type === 'success' && <Check size={20} />}
            {type === 'error' && <X size={20} />}
            <span className="font-medium">{message}</span>
            <button onClick={onClose} className="ml-2 hover:opacity-70">
                <X size={16} />
            </button>
        </div>
    );
};

const AdminMatchCard = ({ match, onUpdate, onAnnounceWinner, t }) => {
    const [editPrice, setEditPrice] = useState(match.priceFraction);
    const [editScore1, setEditScore1] = useState(match.scorePlayer1);
    const [editScore2, setEditScore2] = useState(match.scorePlayer2);
    const [editLiveUrl, setEditLiveUrl] = useState(match.liveUrl || '');
    const [toast, setToast] = useState(null);

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
    };

    const handleUpdate = async (updates, successMsg) => {
        try {
            await onUpdate(match.id, updates);
            showToast(successMsg, 'success');
        } catch (error) {
            showToast('เกิดข้อผิดพลาด: ' + error.message, 'error');
        }
    };

    const favName = match.favSide === 'P1' ? match.player1Name : match.player2Name;
    const statusColors = {
        LIVE: 'bg-red-500/20 border-red-500 text-red-400',
        UPCOMING: 'bg-blue-500/20 border-blue-500 text-blue-400',
        ENDED: 'bg-green-500/20 border-green-500 text-green-400'
    };

    return (
        <>
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
                {/* Header */}
                <div className="bg-slate-900/50 px-5 py-3 border-b border-slate-700 flex justify-between items-center">
                    <div>
                        <div className="text-xs text-slate-400 mb-1">{match.tournament}</div>
                        <div className="font-bold text-white text-lg flex items-center gap-3">
                            <span>{match.player1Name}</span>
                            <span className="text-slate-600 text-sm">VS</span>
                            <span>{match.player2Name}</span>
                        </div>
                    </div>
                    <div className={`px-3 py-1.5 rounded-lg border text-xs font-bold ${statusColors[match.status]}`}>
                        {match.status}
                    </div>
                </div>

                {match.status !== 'ENDED' ? (
                    <div className="p-5">
                        {/* Score & Odds Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                            {/* Current Game */}
                            <div className="bg-slate-900/30 border border-slate-700 rounded-lg p-4">
                                <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wide">
                                    เกมส์ที่
                                </label>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="number"
                                        value={editScore1}
                                        onChange={(e) => setEditScore1(e.target.value === '' ? '' : parseInt(e.target.value))}
                                        min="1"
                                        max={match.totalGames || 9}
                                        className="flex-1 bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white text-center text-lg font-bold focus:border-green-500 outline-none transition"
                                        placeholder="1"
                                    />
                                    <button
                                        onClick={() => handleUpdate({ scorePlayer1: editScore1 || 1, scorePlayer2: 0 }, `อัพเดทเกมส์ที่ ${editScore1 || 1} แล้ว`)}
                                        className="bg-green-600 hover:bg-green-500 p-2 rounded-lg text-white transition"
                                    >
                                        <Check size={18} />
                                    </button>
                                </div>
                                <div className="text-[10px] text-slate-400 mt-1 text-center">
                                    จาก {match.totalGames || 9} เกมส์
                                </div>
                            </div>

                            {/* Odds Edit */}
                            <div className="bg-slate-900/30 border border-slate-700 rounded-lg p-4">
                                <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wide">ราคาต่อรอง</label>
                                <div className="flex items-center gap-2">
                                    <input
                                        value={editPrice}
                                        onChange={(e) => setEditPrice(e.target.value)}
                                        list="odds-list-data"
                                        className="flex-1 bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white text-center text-lg font-mono font-bold focus:border-green-500 outline-none transition"
                                    />
                                    <datalist id="odds-list-data">
                                        {ODDS_SUGGESTIONS.map(odd => (
                                            <option key={odd} value={odd} />
                                        ))}
                                    </datalist>
                                    <button
                                        onClick={() => handleUpdate({ priceFraction: editPrice }, `อัพเดทราคา ${editPrice} แล้ว`)}
                                        className="bg-green-600 hover:bg-green-500 p-2 rounded-lg text-white transition"
                                    >
                                        <Check size={18} />
                                    </button>
                                </div>
                                <div className="text-[10px] text-slate-500 mt-1">ฝั่งต่อ: {favName}</div>
                            </div>

                            {/* Live URL Edit */}
                            <div className="bg-slate-900/30 border border-slate-700 rounded-lg p-4">
                                <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wide">Live URL</label>
                                <div className="flex items-center gap-2">
                                    <input
                                        value={editLiveUrl}
                                        onChange={(e) => setEditLiveUrl(e.target.value)}
                                        placeholder="https://youtube.com/..."
                                        className="flex-1 bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:border-purple-500 outline-none transition"
                                    />
                                    <button
                                        onClick={() => handleUpdate({ liveUrl: editLiveUrl }, 'อัพเดท Live URL แล้ว')}
                                        className="bg-purple-600 hover:bg-purple-500 p-2 rounded-lg text-white transition"
                                    >
                                        <Check size={18} />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Control Actions - Row 1 */}
                        <div className="flex flex-wrap gap-2 mb-3">
                            <button
                                onClick={() => handleUpdate({ favSide: match.favSide === 'P1' ? 'P2' : 'P1' }, `สลับฝั่งต่อเป็น ${match.favSide === 'P1' ? match.player2Name : match.player1Name}`)}
                                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-lg transition font-medium"
                            >
                                {t('toggleFav')}
                            </button>
                            <button
                                onClick={() => handleUpdate({ status: match.status === 'LIVE' ? 'UPCOMING' : 'LIVE' }, match.status === 'LIVE' ? 'เปลี่ยนเป็น UPCOMING แล้ว' : 'เปิด LIVE แล้ว')}
                                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-lg transition font-medium"
                            >
                                {match.status === 'LIVE' ? t('setUpcoming') : t('setLive')}
                            </button>
                            <button
                                onClick={() => handleUpdate({ bettingLocked: !match.bettingLocked }, match.bettingLocked ? 'เปิดรับแทงแล้ว' : 'ปิดรับแทงแล้ว')}
                                className={`px-4 py-2 text-white text-sm rounded-lg transition font-medium flex items-center gap-2 ${match.bettingLocked ? 'bg-red-600 hover:bg-red-500' : 'bg-green-600 hover:bg-green-500'}`}
                            >
                                {match.bettingLocked ? <Unlock size={14} /> : <Lock size={14} />}
                                {match.bettingLocked ? t('unlockBetting') : t('lockBetting')}
                            </button>
                        </div>

                        {/* Winner Actions - Row 2 (Separated) */}
                        <div className="pt-3 border-t border-slate-700">
                            <div className="text-xs font-bold text-slate-400 mb-2 uppercase tracking-wide">ประกาศผู้ชนะ</div>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => onAnnounceWinner(match.id, 'P1')}
                                    className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white text-sm rounded-xl transition font-bold shadow-lg flex items-center justify-center gap-2"
                                >
                                    <Trophy size={16} />
                                    {match.player1Name} ชนะ
                                </button>
                                <button
                                    onClick={() => onAnnounceWinner(match.id, 'P2')}
                                    className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-orange-400 text-white text-sm rounded-xl transition font-bold shadow-lg flex items-center justify-center gap-2"
                                >
                                    <Trophy size={16} />
                                    {match.player2Name} ชนะ
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="p-5">
                        <div className="text-center py-6 bg-green-900/20 rounded-lg border border-green-500/30">
                            <Trophy size={32} className="text-green-400 mx-auto mb-2" />
                            <div className="text-green-400 font-bold text-lg mb-1">{t('matchEnded')}</div>
                            <div className="text-white text-sm">
                                {t('winner')}: <span className="font-bold">{match.winnerSide === 'P1' ? match.player1Name : match.player2Name}</span>
                            </div>
                            <div className="text-slate-400 text-xs mt-2">
                                Final Score: {match.scorePlayer1} - {match.scorePlayer2}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};
