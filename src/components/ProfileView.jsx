import React, { useState, useEffect } from 'react';
import { User, Trophy, TrendingUp, TrendingDown, Calendar, Target, Award, ArrowDownCircle, Wallet } from 'lucide-react';
import API from '../api.js';

export const ProfileView = ({ onBack, t }) => {
    const [profile, setProfile] = useState(null);
    const [bets, setBets] = useState([]);
    const [filter, setFilter] = useState('ALL');
    const [loading, setLoading] = useState(true);

    // Withdrawal states
    const [showWithdrawModal, setShowWithdrawModal] = useState(false);
    const [withdrawAmount, setWithdrawAmount] = useState('');
    const [withdrawLoading, setWithdrawLoading] = useState(false);
    const [withdrawals, setWithdrawals] = useState([]);

    useEffect(() => {
        loadProfile();
        loadWithdrawals();
    }, []);

    useEffect(() => {
        if (profile) {
            loadBets();
        }
    }, [filter, profile]);

    const loadProfile = async () => {
        try {
            const profileData = await API.getUserProfile();
            setProfile(profileData);
            setLoading(false);
        } catch (error) {
            console.error('Error loading profile:', error);
            setLoading(false);
        }
    };

    const loadBets = async () => {
        try {
            const betsData = await API.getUserBets(profile.id, filter);
            setBets(betsData);
        } catch (error) {
            console.error('Error loading bets:', error);
        }
    };

    const loadWithdrawals = async () => {
        try {
            const data = await API.getUserWithdrawals();
            setWithdrawals(data);
        } catch (error) {
            console.error('Error loading withdrawals:', error);
        }
    };



    const handleWithdraw = async () => {
        const amount = parseInt(withdrawAmount);
        if (!amount || amount < 100) {
            alert('ถอนขั้นต่ำ 100 เหรียญ');
            return;
        }
        if (amount > profile.coins) {
            alert('เหรียญไม่พอ');
            return;
        }

        setWithdrawLoading(true);
        try {
            const result = await API.createWithdrawal(amount);
            setProfile({ ...profile, coins: result.user.coins });
            setWithdrawAmount('');
            setShowWithdrawModal(false);
            loadWithdrawals();
            alert('ส่งคำขอถอนเงินสำเร็จ กรุณารอการอนุมัติ');
        } catch (error) {
            alert(error.message);
        }
        setWithdrawLoading(false);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-slate-400">Loading...</div>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-red-400">Error loading profile</div>
            </div>
        );
    }

    const rankColors = {
        BRONZE: 'from-orange-600 to-orange-800',
        SILVER: 'from-gray-400 to-gray-600',
        GOLD: 'from-yellow-400 to-yellow-600',
        PLATINUM: 'from-slate-300 to-slate-500',
        DIAMOND: 'from-cyan-400 to-blue-500'
    };

    const withdrawalStatusColors = {
        PENDING: 'bg-yellow-500/20 text-yellow-400',
        APPROVED: 'bg-green-500/20 text-green-400',
        REJECTED: 'bg-red-500/20 text-red-400'
    };

    return (
        <div className="max-w-[1400px] mx-auto animate-fade-in">
            {/* Header */}
            <div className="mb-8">
                <button onClick={onBack} className="text-slate-400 hover:text-white transition mb-4 flex items-center gap-2">
                    ← กลับ
                </button>
                <h1 className="text-3xl font-bold text-white">โปรไฟล์ของฉัน</h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Column - Profile Card */}
                <div className="lg:col-span-4 space-y-6">
                    {/* Profile Info */}
                    <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-2xl p-6 shadow-xl">
                        <div className="flex flex-col items-center">
                            {/* Avatar */}
                            <div className="relative mb-4">
                                <img
                                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.id || profile.phone || 'user'}`}
                                    alt={profile.username}
                                    className="w-24 h-24 rounded-full border-4 border-slate-700 bg-slate-700"
                                />
                                <div className={`absolute -bottom-2 -right-2 w-10 h-10 rounded-full bg-gradient-to-br ${rankColors[profile.rank]} flex items-center justify-center text-xl border-2 border-slate-900`}>
                                    {profile.rank === 'BRONZE' && '🥉'}
                                    {profile.rank === 'SILVER' && '🥈'}
                                    {profile.rank === 'GOLD' && '🥇'}
                                    {profile.rank === 'PLATINUM' && '💎'}
                                    {profile.rank === 'DIAMOND' && '💠'}
                                </div>
                            </div>

                            {/* Username */}
                            <div className="flex items-center gap-2 mb-2">
                                <h2 className="text-2xl font-bold text-white">{profile.username}</h2>
                            </div>

                            {/* Rank */}
                            <div className={`px-4 py-1 rounded-full bg-gradient-to-r ${rankColors[profile.rank]} text-white text-sm font-bold mb-4`}>
                                {profile.rank}
                            </div>

                            {/* Member Since */}
                            <div className="text-xs text-slate-400 flex items-center gap-1">
                                <Calendar size={12} />
                                สมาชิกตั้งแต่ {new Date(profile.createdAt).toLocaleDateString('th-TH')}
                            </div>
                        </div>

                        {/* Divider */}
                        <div className="border-t border-slate-700 my-6"></div>

                        {/* Wallet */}
                        <div className="space-y-3">
                            <div className="bg-slate-900/50 rounded-lg p-4">
                                <div className="text-xs text-slate-400 mb-1">เหรียญ</div>
                                <div className="text-2xl font-bold text-green-400">{profile.coins.toLocaleString()}</div>
                            </div>
                            <div className="bg-slate-900/50 rounded-lg p-4">
                                <div className="text-xs text-slate-400 mb-1">แต้มรางวัล</div>
                                <div className="text-2xl font-bold text-yellow-400">{profile.rewardPoints.toLocaleString()}</div>
                            </div>

                            {/* Withdraw Button */}
                            <button
                                onClick={() => setShowWithdrawModal(true)}
                                className="w-full py-3 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 rounded-lg text-white font-bold flex items-center justify-center gap-2 transition-all"
                            >
                                <ArrowDownCircle size={20} />
                                ถอนเงิน
                            </button>
                        </div>
                    </div>

                    {/* Withdrawal History */}
                    {withdrawals.length > 0 && (
                        <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-2xl p-6 shadow-xl">
                            <h3 className="font-bold text-lg text-white mb-4 flex items-center gap-2">
                                <Wallet size={20} className="text-orange-400" />
                                ประวัติถอนเงิน
                            </h3>
                            <div className="space-y-2 max-h-48 overflow-y-auto">
                                {withdrawals.slice(0, 5).map(w => (
                                    <div key={w.id} className="flex justify-between items-center p-3 bg-slate-900/50 rounded-lg">
                                        <div>
                                            <div className="text-white font-medium">-{w.amount.toLocaleString()}</div>
                                            <div className="text-xs text-slate-400">{new Date(w.createdAt).toLocaleDateString('th-TH')}</div>
                                        </div>
                                        <span className={`px-2 py-1 rounded text-xs font-medium ${withdrawalStatusColors[w.status]}`}>
                                            {w.status === 'PENDING' && 'รอดำเนินการ'}
                                            {w.status === 'APPROVED' && 'อนุมัติแล้ว'}
                                            {w.status === 'REJECTED' && 'ปฏิเสธ'}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Statistics Card */}
                    <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-2xl p-6 shadow-xl">
                        <h3 className="font-bold text-lg text-white mb-4 flex items-center gap-2">
                            <Trophy size={20} className="text-yellow-400" />
                            สถิติการเล่น
                        </h3>

                        <div className="space-y-4">
                            {/* Win Rate */}
                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-sm text-slate-400">อัตราชนะ</span>
                                    <span className="text-lg font-bold text-green-400">{profile.winRate}%</span>
                                </div>
                                <div className="w-full bg-slate-700 rounded-full h-2">
                                    <div
                                        className="bg-gradient-to-r from-green-500 to-green-400 h-2 rounded-full transition-all"
                                        style={{ width: `${profile.winRate}%` }}
                                    ></div>
                                </div>
                            </div>

                            {/* Total Bets */}
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-400">จำนวนการแทงทั้งหมด</span>
                                <span className="text-lg font-bold text-white">{profile.totalBets}</span>
                            </div>

                            {/* Won Bets */}
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-400 flex items-center gap-1">
                                    <TrendingUp size={14} className="text-green-400" />
                                    ชนะ
                                </span>
                                <span className="text-lg font-bold text-green-400">{profile.wonBets}</span>
                            </div>

                            {/* Lost Bets */}
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-400 flex items-center gap-1">
                                    <TrendingDown size={14} className="text-red-400" />
                                    แพ้
                                </span>
                                <span className="text-lg font-bold text-red-400">{profile.lostBets}</span>
                            </div>

                            {/* Divider */}
                            <div className="border-t border-slate-700 my-4"></div>

                            {/* Total Staked */}
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-400">เงินเดิมพันทั้งหมด</span>
                                <span className="text-lg font-bold text-slate-300">{profile.totalStaked.toLocaleString()}</span>
                            </div>

                            {/* Total Won */}
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-400">เงินที่ได้รับทั้งหมด</span>
                                <span className="text-lg font-bold text-green-400">{profile.totalWon.toLocaleString()}</span>
                            </div>

                            {/* Net Profit */}
                            <div className="flex justify-between items-center bg-slate-900/50 rounded-lg p-3 -mx-2">
                                <span className="text-sm font-bold text-white">กำไรสุทธิ</span>
                                <span className={`text-xl font-bold ${profile.netProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                    {profile.netProfit >= 0 ? '+' : ''}{profile.netProfit.toLocaleString()}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column - Bet History */}
                <div className="lg:col-span-8">
                    <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-2xl p-6 shadow-xl">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-xl text-white flex items-center gap-2">
                                <Target size={20} className="text-blue-400" />
                                ประวัติการแทง
                            </h3>

                            {/* Filter Tabs */}
                            <div className="flex gap-2">
                                {['ALL', 'PENDING', 'WON', 'LOST'].map(f => (
                                    <button
                                        key={f}
                                        onClick={() => setFilter(f)}
                                        className={`px-4 py-2 rounded-lg text-sm font-medium transition ${filter === f
                                            ? 'bg-green-600 text-white'
                                            : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                                            }`}
                                    >
                                        {f === 'ALL' && 'ทั้งหมด'}
                                        {f === 'PENDING' && 'รอผล'}
                                        {f === 'WON' && 'ชนะ'}
                                        {f === 'LOST' && 'แพ้'}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Bet List */}
                        <div className="space-y-3 max-h-[600px] overflow-y-auto">
                            {bets.length === 0 ? (
                                <div className="text-center py-12 text-slate-500">
                                    ไม่มีประวัติการแทง
                                </div>
                            ) : (
                                bets.map(bet => (
                                    <BetHistoryCard key={bet.id} bet={bet} />
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Withdrawal Modal */}
            {showWithdrawModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setShowWithdrawModal(false)}>
                    <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-2xl w-full max-w-md p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                <ArrowDownCircle className="text-orange-400" />
                                ถอนเงิน
                            </h3>
                            <button onClick={() => setShowWithdrawModal(false)} className="p-1 hover:bg-slate-700 rounded-lg">
                                <X className="w-5 h-5 text-slate-400" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div className="p-4 bg-slate-900/50 rounded-xl">
                                <div className="text-sm text-slate-400">เหรียญปัจจุบัน</div>
                                <div className="text-2xl font-bold text-green-400">{profile.coins.toLocaleString()}</div>
                            </div>

                            <div>
                                <label className="text-sm text-slate-400 block mb-2">จำนวนที่ต้องการถอน (ขั้นต่ำ 100)</label>
                                <input
                                    type="number"
                                    value={withdrawAmount}
                                    onChange={e => setWithdrawAmount(e.target.value)}
                                    placeholder="ระบุจำนวนเหรียญ"
                                    className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-xl text-white text-lg focus:outline-none focus:border-orange-500"
                                />
                            </div>

                            <div className="grid grid-cols-4 gap-2">
                                {[100, 500, 1000, profile.coins].map(amount => (
                                    <button
                                        key={amount}
                                        onClick={() => setWithdrawAmount(Math.min(amount, profile.coins).toString())}
                                        className="py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-white text-sm font-medium transition"
                                    >
                                        {amount === profile.coins ? 'ทั้งหมด' : amount.toLocaleString()}
                                    </button>
                                ))}
                            </div>

                            <button
                                onClick={handleWithdraw}
                                disabled={withdrawLoading || !withdrawAmount}
                                className="w-full py-3 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 disabled:opacity-50 rounded-xl text-white font-bold transition-all"
                            >
                                {withdrawLoading ? 'กำลังดำเนินการ...' : 'ยืนยันถอนเงิน'}
                            </button>

                            <p className="text-xs text-slate-500 text-center">
                                เหรียญจะถูกหักทันที และคืนให้หากถูกปฏิเสธ
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const BetHistoryCard = ({ bet }) => {
    const statusColors = {
        PENDING: 'bg-yellow-500/20 border-yellow-500 text-yellow-400',
        WON: 'bg-green-500/20 border-green-500 text-green-400',
        LOST: 'bg-red-500/20 border-red-500 text-red-400'
    };

    const statusText = {
        PENDING: 'รอผล',
        WON: 'ชนะ',
        LOST: 'แพ้'
    };

    return (
        <div className="bg-slate-900/30 border border-slate-700 rounded-lg p-4 hover:bg-slate-900/50 transition">
            <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                    <div className="text-sm text-slate-400 mb-1">
                        {new Date(bet.createdAt).toLocaleString('th-TH')}
                    </div>
                    <div className="font-bold text-white">
                        แทง {bet.side === 'P1' ? 'ผู้เล่น 1' : 'ผู้เล่น 2'}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                        ราคา: {bet.priceFractionSnapshot} • {bet.favSideAtBet === bet.side ? 'ต่อ' : 'รอง'}
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-red-400 font-mono font-bold">-{bet.stakeCoins}</div>
                    {bet.status === 'WON' && (
                        <div className="text-green-400 font-mono font-bold text-sm">+{bet.rewardPointsAwarded}</div>
                    )}
                </div>
            </div>
            <div className={`inline-block px-3 py-1 rounded-lg border text-xs font-bold ${statusColors[bet.status]}`}>
                {statusText[bet.status]}
            </div>
        </div>
    );
};
