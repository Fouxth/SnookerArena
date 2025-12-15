import React, { useState, useEffect } from 'react';
import {
    LayoutDashboard, Users, ArrowDownCircle, ArrowUpCircle,
    History, X, Search, Check, Ban, Coins, Eye,
    ChevronLeft, ChevronRight, AlertCircle, RefreshCw, Gamepad2,
    TrendingUp, TrendingDown, Download, Calendar, BarChart3
} from 'lucide-react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import * as XLSX from 'xlsx';
import API from '../api';
import { AdminPanelView } from './AdminPanelView';

// Status badge component
const StatusBadge = ({ status }) => {
    const styles = {
        PENDING: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
        SUCCESS: 'bg-green-500/20 text-green-400 border-green-500/30',
        APPROVED: 'bg-green-500/20 text-green-400 border-green-500/30',
        FAILED: 'bg-red-500/20 text-red-400 border-red-500/30',
        REJECTED: 'bg-red-500/20 text-red-400 border-red-500/30',
        WON: 'bg-green-500/20 text-green-400 border-green-500/30',
        LOST: 'bg-red-500/20 text-red-400 border-red-500/30',
        user: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
        admin: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
        banned: 'bg-red-500/20 text-red-400 border-red-500/30',
    };
    return (
        <span className={`px-2 py-1 rounded-full text-xs font-medium border ${styles[status] || 'bg-gray-500/20 text-gray-400'}`}>
            {status}
        </span>
    );
};

// Stat card component
const StatCard = ({ title, value, subtitle, icon: Icon, color, change }) => (
    <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">
        <div className="flex items-center justify-between">
            <div>
                <p className="text-gray-400 text-sm">{title}</p>
                <p className={`text-3xl font-bold mt-1 ${color}`}>{typeof value === 'number' ? value.toLocaleString() : value}</p>
                {subtitle && <p className="text-gray-500 text-xs mt-1">{subtitle}</p>}
                {change !== undefined && (
                    <div className={`flex items-center gap-1 mt-1 text-xs ${change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {change >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                        {change >= 0 ? '+' : ''}{change}% จากเดือนก่อน
                    </div>
                )}
            </div>
            <div className={`p-3 rounded-xl ${color} bg-opacity-10`}>
                <Icon className={`w-6 h-6 ${color}`} />
            </div>
        </div>
    </div>
);

// Modal wrapper
const Modal = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-lg max-h-[80vh] overflow-auto" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between p-4 border-b border-gray-700">
                    <h3 className="text-lg font-semibold text-white">{title}</h3>
                    <button onClick={onClose} className="p-1 hover:bg-gray-700 rounded-lg">
                        <X className="w-5 h-5 text-gray-400" />
                    </button>
                </div>
                <div className="p-4">{children}</div>
            </div>
        </div>
    );
};

// Enhanced Dashboard Overview View
const DashboardOverview = ({ stats, onRefresh }) => {
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [chartView, setChartView] = useState('daily'); // 'daily' or 'monthly'
    const [exportType, setExportType] = useState('transactions');

    useEffect(() => {
        loadAnalytics();
    }, []);

    const loadAnalytics = async () => {
        try {
            const data = await API.getAdminAnalytics();
            setAnalytics(data);
        } catch (err) {
            console.error('Failed to load analytics:', err);
        }
        setLoading(false);
    };

    const handleExport = async () => {
        try {
            const result = await API.exportAdminReport(exportType);
            const ws = XLSX.utils.json_to_sheet(result.data);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, exportType);
            XLSX.writeFile(wb, `${exportType}_report_${new Date().toISOString().split('T')[0]}.xlsx`);
        } catch (err) {
            alert('Export failed: ' + err.message);
        }
    };

    if (loading) {
        return <div className="text-white text-center py-12">กำลังโหลด Analytics...</div>;
    }

    const chartData = chartView === 'daily' ? analytics?.dailyData : analytics?.monthlyData;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">📊 Dashboard Analytics</h2>
                <div className="flex gap-2">
                    <select
                        value={exportType}
                        onChange={e => setExportType(e.target.value)}
                        className="px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white text-sm"
                    >
                        <option value="transactions">Transactions</option>
                        <option value="bets">Bets</option>
                        <option value="withdrawals">Withdrawals</option>
                    </select>
                    <button onClick={handleExport} className="px-4 py-2 bg-green-600 hover:bg-green-500 rounded-lg text-white text-sm flex items-center gap-2">
                        <Download size={16} /> Export Excel
                    </button>
                    <button onClick={() => { onRefresh(); loadAnalytics(); }} className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors">
                        <RefreshCw className="w-5 h-5 text-gray-300" />
                    </button>
                </div>
            </div>

            {/* Period Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                <StatCard
                    title="วันนี้"
                    value={analytics?.today?.deposits || 0}
                    subtitle={`ถอน: ${(analytics?.today?.withdrawals || 0).toLocaleString()}`}
                    icon={Calendar}
                    color="text-blue-400"
                />
                <StatCard
                    title="สัปดาห์นี้"
                    value={analytics?.thisWeek?.deposits || 0}
                    subtitle={`กำไร: ${(analytics?.thisWeek?.profit || 0).toLocaleString()}`}
                    icon={BarChart3}
                    color="text-purple-400"
                />
                <StatCard
                    title="เดือนนี้"
                    value={analytics?.thisMonth?.deposits || 0}
                    icon={TrendingUp}
                    color="text-green-400"
                    change={analytics?.monthChange}
                />
                <StatCard
                    title="ปีนี้"
                    value={analytics?.thisYear?.deposits || 0}
                    subtitle={`ผู้ใช้ใหม่: ${analytics?.thisYear?.newUsers || 0}`}
                    icon={Coins}
                    color="text-yellow-400"
                />
                <StatCard
                    title="Active Users"
                    value={analytics?.activeUsers || 0}
                    subtitle="24 ชั่วโมงที่ผ่านมา"
                    icon={Users}
                    color="text-cyan-400"
                />
            </div>

            {/* Revenue Chart */}
            <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-white">📈 กราฟรายได้</h3>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setChartView('daily')}
                            className={`px-3 py-1 rounded-lg text-sm ${chartView === 'daily' ? 'bg-green-600 text-white' : 'bg-gray-700 text-gray-300'}`}
                        >
                            รายวัน
                        </button>
                        <button
                            onClick={() => setChartView('monthly')}
                            className={`px-3 py-1 rounded-lg text-sm ${chartView === 'monthly' ? 'bg-green-600 text-white' : 'bg-gray-700 text-gray-300'}`}
                        >
                            รายเดือน
                        </button>
                    </div>
                </div>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                            <defs>
                                <linearGradient id="colorDeposits" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorWithdrawals" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                            <XAxis dataKey={chartView === 'daily' ? 'date' : 'month'} stroke="#9ca3af" fontSize={12} />
                            <YAxis stroke="#9ca3af" fontSize={12} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                                labelStyle={{ color: '#fff' }}
                            />
                            <Area type="monotone" dataKey="deposits" stroke="#22c55e" fill="url(#colorDeposits)" name="ฝาก" />
                            <Area type="monotone" dataKey="withdrawals" stroke="#ef4444" fill="url(#colorWithdrawals)" name="ถอน" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Pending Actions */}
                <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-white mb-4">⏳ รอดำเนินการ</h3>
                    <div className="space-y-3">
                        <div className="flex justify-between items-center p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                            <span className="text-yellow-400">ฝากเงินรอตรวจสอบ</span>
                            <span className="text-2xl font-bold text-yellow-400">{stats.deposits?.pending || 0}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                            <span className="text-orange-400">ถอนเงินรอตรวจสอบ</span>
                            <span className="text-2xl font-bold text-orange-400">{stats.withdrawals?.pending || 0}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                            <span className="text-blue-400">Bets รอผล</span>
                            <span className="text-2xl font-bold text-blue-400">{stats.bets?.pending || 0}</span>
                        </div>
                    </div>
                </div>

                {/* Top Users */}
                <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-white mb-4">🏆 Top Users (ยอดเดิมพัน)</h3>
                    <div className="space-y-2 max-h-48 overflow-auto">
                        {analytics?.topUsers?.slice(0, 5).map((user, i) => (
                            <div key={user.id} className="flex justify-between items-center p-2 bg-gray-900/50 rounded-lg">
                                <div className="flex items-center gap-2">
                                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-yellow-500' : i === 1 ? 'bg-gray-400' : i === 2 ? 'bg-orange-600' : 'bg-gray-600'}`}>
                                        {i + 1}
                                    </span>
                                    <span className="text-white">{user.username}</span>
                                </div>
                                <div className="text-right">
                                    <div className="text-yellow-400 font-medium">{user.totalBets.toLocaleString()}</div>
                                    <div className="text-xs text-gray-400">{user.wins}/{user.betCount} ชนะ</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

// User Management View
const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [adjustModal, setAdjustModal] = useState(null);
    const [adjustAmount, setAdjustAmount] = useState('');
    const [adjustReason, setAdjustReason] = useState('');

    const loadUsers = async () => {
        setLoading(true);
        try {
            const result = await API.getAdminUsers({ search });
            setUsers(result.users);
        } catch (err) {
            console.error(err);
        }
        setLoading(false);
    };

    useEffect(() => { loadUsers(); }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        loadUsers();
    };

    const handleAdjustCoins = async () => {
        if (!adjustAmount || isNaN(parseInt(adjustAmount))) return;
        try {
            await API.adjustUserCoins(adjustModal.id, parseInt(adjustAmount), adjustReason);
            setAdjustModal(null);
            setAdjustAmount('');
            setAdjustReason('');
            loadUsers();
        } catch (err) {
            alert(err.message);
        }
    };

    const handleBan = async (user) => {
        const isBanned = user.role === 'banned';
        if (!confirm(isBanned ? 'ปลดแบนผู้ใช้นี้?' : 'แบนผู้ใช้นี้?')) return;
        try {
            await API.banUser(user.id, !isBanned);
            loadUsers();
        } catch (err) {
            alert(err.message);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">👥 จัดการสมาชิก</h2>
                <form onSubmit={handleSearch} className="flex gap-2">
                    <input
                        type="text"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="ค้นหาชื่อ/เบอร์โทร..."
                        className="px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
                    />
                    <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white">
                        <Search className="w-5 h-5" />
                    </button>
                </form>
            </div>

            <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-900/50">
                        <tr>
                            <th className="px-4 py-3 text-left text-gray-400 text-sm">ผู้ใช้</th>
                            <th className="px-4 py-3 text-left text-gray-400 text-sm">เบอร์โทร</th>
                            <th className="px-4 py-3 text-right text-gray-400 text-sm">เหรียญ</th>
                            <th className="px-4 py-3 text-center text-gray-400 text-sm">Bets</th>
                            <th className="px-4 py-3 text-center text-gray-400 text-sm">สถานะ</th>
                            <th className="px-4 py-3 text-center text-gray-400 text-sm">จัดการ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700/50">
                        {users.map(user => (
                            <tr key={user.id} className="hover:bg-gray-700/30">
                                <td className="px-4 py-3">
                                    <p className="text-white font-medium">{user.username}</p>
                                    <p className="text-gray-400 text-xs">{user.email}</p>
                                </td>
                                <td className="px-4 py-3 text-gray-300">{user.phone || '-'}</td>
                                <td className="px-4 py-3 text-right text-yellow-400 font-medium">{user.coins.toLocaleString()}</td>
                                <td className="px-4 py-3 text-center text-gray-300">
                                    {user.wonBets}/{user.totalBets}
                                </td>
                                <td className="px-4 py-3 text-center">
                                    <StatusBadge status={user.role} />
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex items-center justify-center gap-2">
                                        <button onClick={() => setSelectedUser(user)} className="p-1.5 bg-gray-600 hover:bg-gray-500 rounded-lg" title="ดูรายละเอียด">
                                            <Eye className="w-4 h-4 text-gray-300" />
                                        </button>
                                        <button onClick={() => setAdjustModal(user)} className="p-1.5 bg-yellow-600 hover:bg-yellow-500 rounded-lg" title="ปรับเหรียญ">
                                            <Coins className="w-4 h-4 text-white" />
                                        </button>
                                        <button onClick={() => handleBan(user)} className={`p-1.5 rounded-lg ${user.role === 'banned' ? 'bg-green-600 hover:bg-green-500' : 'bg-red-600 hover:bg-red-500'}`} title={user.role === 'banned' ? 'ปลดแบน' : 'แบน'}>
                                            <Ban className="w-4 h-4 text-white" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* User Detail Modal */}
            <Modal isOpen={!!selectedUser} onClose={() => setSelectedUser(null)} title="รายละเอียดสมาชิก">
                {selectedUser && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div><span className="text-gray-400">ชื่อผู้ใช้:</span> <span className="text-white">{selectedUser.username}</span></div>
                            <div><span className="text-gray-400">เบอร์โทร:</span> <span className="text-white">{selectedUser.phone}</span></div>
                            <div><span className="text-gray-400">เหรียญ:</span> <span className="text-yellow-400">{selectedUser.coins?.toLocaleString()}</span></div>
                            <div><span className="text-gray-400">RP:</span> <span className="text-purple-400">{selectedUser.rewardPoints}</span></div>
                            <div><span className="text-gray-400">ธนาคาร:</span> <span className="text-white">{selectedUser.bank || '-'}</span></div>
                            <div><span className="text-gray-400">เลขบัญชี:</span> <span className="text-white">{selectedUser.bankAccountNumber || '-'}</span></div>
                        </div>
                        <div className="pt-4 border-t border-gray-700">
                            <p className="text-gray-400 text-sm">สถิติ: ชนะ {selectedUser.wonBets} / แพ้ {selectedUser.lostBets} จาก {selectedUser.totalBets} ครั้ง</p>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Adjust Coins Modal */}
            <Modal isOpen={!!adjustModal} onClose={() => setAdjustModal(null)} title="ปรับยอดเหรียญ">
                {adjustModal && (
                    <div className="space-y-4">
                        <p className="text-gray-300">ผู้ใช้: <span className="text-white font-medium">{adjustModal.username}</span></p>
                        <p className="text-gray-300">เหรียญปัจจุบัน: <span className="text-yellow-400 font-medium">{adjustModal.coins?.toLocaleString()}</span></p>
                        <input
                            type="number"
                            value={adjustAmount}
                            onChange={e => setAdjustAmount(e.target.value)}
                            placeholder="จำนวน (+ เพิ่ม, - ลด)"
                            className="w-full px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                        />
                        <input
                            type="text"
                            value={adjustReason}
                            onChange={e => setAdjustReason(e.target.value)}
                            placeholder="เหตุผล (ไม่บังคับ)"
                            className="w-full px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                        />
                        <button onClick={handleAdjustCoins} className="w-full py-2 bg-yellow-600 hover:bg-yellow-500 rounded-lg text-white font-medium">
                            ยืนยัน
                        </button>
                    </div>
                )}
            </Modal>
        </div>
    );
};

// Deposit Management View
const DepositManagement = () => {
    const [deposits, setDeposits] = useState([]);
    const [filter, setFilter] = useState('');
    const [loading, setLoading] = useState(false);

    const loadDeposits = async () => {
        setLoading(true);
        try {
            const result = await API.getAdminDeposits({ status: filter || undefined });
            setDeposits(result.deposits);
        } catch (err) {
            console.error(err);
        }
        setLoading(false);
    };

    useEffect(() => { loadDeposits(); }, [filter]);

    const handleApprove = async (deposit) => {
        if (!confirm(`อนุมัติเติมเงิน ${deposit.amount} บาท ให้ ${deposit.username}?`)) return;
        try {
            await API.approveDeposit(deposit.id);
            loadDeposits();
        } catch (err) {
            alert(err.message);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">💰 จัดการเติมเงิน</h2>
                <select value={filter} onChange={e => setFilter(e.target.value)} className="px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white">
                    <option value="">ทั้งหมด</option>
                    <option value="PENDING">รอดำเนินการ</option>
                    <option value="SUCCESS">สำเร็จ</option>
                    <option value="FAILED">ล้มเหลว</option>
                </select>
            </div>

            <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-900/50">
                        <tr>
                            <th className="px-4 py-3 text-left text-gray-400 text-sm">ผู้ใช้</th>
                            <th className="px-4 py-3 text-right text-gray-400 text-sm">จำนวน</th>
                            <th className="px-4 py-3 text-left text-gray-400 text-sm">ธนาคาร</th>
                            <th className="px-4 py-3 text-center text-gray-400 text-sm">สถานะ</th>
                            <th className="px-4 py-3 text-center text-gray-400 text-sm">วันที่</th>
                            <th className="px-4 py-3 text-center text-gray-400 text-sm">จัดการ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700/50">
                        {deposits.map(deposit => (
                            <tr key={deposit.id} className="hover:bg-gray-700/30">
                                <td className="px-4 py-3">
                                    <p className="text-white font-medium">{deposit.username}</p>
                                    <p className="text-gray-400 text-xs">{deposit.phone}</p>
                                </td>
                                <td className="px-4 py-3 text-right text-green-400 font-medium">+{deposit.amount?.toLocaleString()}</td>
                                <td className="px-4 py-3">
                                    <p className="text-white">{deposit.bank}</p>
                                    <p className="text-gray-400 text-xs">{deposit.bankAccountNumber}</p>
                                </td>
                                <td className="px-4 py-3 text-center">
                                    <StatusBadge status={deposit.status} />
                                </td>
                                <td className="px-4 py-3 text-center text-gray-400 text-sm">
                                    {new Date(deposit.createdAt).toLocaleDateString('th-TH')}
                                </td>
                                <td className="px-4 py-3 text-center">
                                    {deposit.status === 'PENDING' && (
                                        <button onClick={() => handleApprove(deposit)} className="px-3 py-1 bg-green-600 hover:bg-green-500 rounded-lg text-white text-sm">
                                            อนุมัติ
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

// Withdrawal Management View
const WithdrawalManagement = () => {
    const [withdrawals, setWithdrawals] = useState([]);
    const [filter, setFilter] = useState('PENDING');
    const [loading, setLoading] = useState(false);
    const [noteModal, setNoteModal] = useState(null);
    const [note, setNote] = useState('');

    const loadWithdrawals = async () => {
        setLoading(true);
        try {
            const result = await API.getAdminWithdrawals({ status: filter || undefined });
            setWithdrawals(result.withdrawals);
        } catch (err) {
            console.error(err);
        }
        setLoading(false);
    };

    useEffect(() => { loadWithdrawals(); }, [filter]);

    const handleApprove = async (withdrawal) => {
        if (!confirm(`อนุมัติถอนเงิน ${withdrawal.amount} บาท ให้ ${withdrawal.username}?`)) return;
        try {
            await API.approveWithdrawal(withdrawal.id);
            loadWithdrawals();
        } catch (err) {
            alert(err.message);
        }
    };

    const handleReject = async () => {
        if (!noteModal) return;
        try {
            await API.rejectWithdrawal(noteModal.id, note);
            setNoteModal(null);
            setNote('');
            loadWithdrawals();
        } catch (err) {
            alert(err.message);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">💸 จัดการถอนเงิน</h2>
                <select value={filter} onChange={e => setFilter(e.target.value)} className="px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white">
                    <option value="">ทั้งหมด</option>
                    <option value="PENDING">รอดำเนินการ</option>
                    <option value="APPROVED">อนุมัติแล้ว</option>
                    <option value="REJECTED">ปฏิเสธแล้ว</option>
                </select>
            </div>

            <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-900/50">
                        <tr>
                            <th className="px-4 py-3 text-left text-gray-400 text-sm">ผู้ใช้</th>
                            <th className="px-4 py-3 text-right text-gray-400 text-sm">จำนวน</th>
                            <th className="px-4 py-3 text-left text-gray-400 text-sm">บัญชีปลายทาง</th>
                            <th className="px-4 py-3 text-center text-gray-400 text-sm">สถานะ</th>
                            <th className="px-4 py-3 text-center text-gray-400 text-sm">วันที่</th>
                            <th className="px-4 py-3 text-center text-gray-400 text-sm">จัดการ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700/50">
                        {withdrawals.map(withdrawal => (
                            <tr key={withdrawal.id} className="hover:bg-gray-700/30">
                                <td className="px-4 py-3">
                                    <p className="text-white font-medium">{withdrawal.username}</p>
                                    <p className="text-gray-400 text-xs">{withdrawal.phone}</p>
                                </td>
                                <td className="px-4 py-3 text-right text-red-400 font-medium">-{withdrawal.amount?.toLocaleString()}</td>
                                <td className="px-4 py-3">
                                    <p className="text-white">{withdrawal.bank}</p>
                                    <p className="text-gray-400 text-xs">{withdrawal.bankAccountNumber} ({withdrawal.bankAccountName})</p>
                                </td>
                                <td className="px-4 py-3 text-center">
                                    <StatusBadge status={withdrawal.status} />
                                </td>
                                <td className="px-4 py-3 text-center text-gray-400 text-sm">
                                    {new Date(withdrawal.createdAt).toLocaleDateString('th-TH')}
                                </td>
                                <td className="px-4 py-3 text-center">
                                    {withdrawal.status === 'PENDING' && (
                                        <div className="flex items-center justify-center gap-2">
                                            <button onClick={() => handleApprove(withdrawal)} className="px-3 py-1 bg-green-600 hover:bg-green-500 rounded-lg text-white text-sm">
                                                อนุมัติ
                                            </button>
                                            <button onClick={() => setNoteModal(withdrawal)} className="px-3 py-1 bg-red-600 hover:bg-red-500 rounded-lg text-white text-sm">
                                                ปฏิเสธ
                                            </button>
                                        </div>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Reject Modal */}
            <Modal isOpen={!!noteModal} onClose={() => setNoteModal(null)} title="ปฏิเสธคำขอถอนเงิน">
                <div className="space-y-4">
                    <p className="text-gray-300">ผู้ใช้: <span className="text-white">{noteModal?.username}</span></p>
                    <p className="text-gray-300">จำนวน: <span className="text-red-400">{noteModal?.amount?.toLocaleString()} บาท</span></p>
                    <textarea
                        value={note}
                        onChange={e => setNote(e.target.value)}
                        placeholder="เหตุผลที่ปฏิเสธ (ไม่บังคับ)"
                        className="w-full px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white resize-none h-24 focus:outline-none focus:border-red-500"
                    />
                    <button onClick={handleReject} className="w-full py-2 bg-red-600 hover:bg-red-500 rounded-lg text-white font-medium">
                        ยืนยันปฏิเสธ
                    </button>
                </div>
            </Modal>
        </div>
    );
};

// Bet History View
const BetHistory = ({ matches }) => {
    const [bets, setBets] = useState([]);
    const [filter, setFilter] = useState('');
    const [matchFilter, setMatchFilter] = useState('');
    const [loading, setLoading] = useState(false);

    const loadBets = async () => {
        setLoading(true);
        try {
            const params = {};
            if (filter) params.status = filter;
            if (matchFilter) params.matchId = matchFilter;
            const result = await API.getAdminBets(params);
            setBets(result.bets);
        } catch (err) {
            console.error(err);
        }
        setLoading(false);
    };

    useEffect(() => { loadBets(); }, [filter, matchFilter]);

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
                <h2 className="text-xl font-bold text-white">🎯 ประวัติการเดิมพัน</h2>
                <div className="flex gap-2">
                    <select value={filter} onChange={e => setFilter(e.target.value)} className="px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white">
                        <option value="">ทุกสถานะ</option>
                        <option value="PENDING">รอผล</option>
                        <option value="WON">ชนะ</option>
                        <option value="LOST">แพ้</option>
                    </select>
                    <select value={matchFilter} onChange={e => setMatchFilter(e.target.value)} className="px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white max-w-xs">
                        <option value="">ทุกแมตช์</option>
                        {matches?.map(m => (
                            <option key={m.id} value={m.id}>{m.player1Name} vs {m.player2Name}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-900/50">
                        <tr>
                            <th className="px-4 py-3 text-left text-gray-400 text-sm">ผู้ใช้</th>
                            <th className="px-4 py-3 text-left text-gray-400 text-sm">แมตช์</th>
                            <th className="px-4 py-3 text-center text-gray-400 text-sm">เลือก</th>
                            <th className="px-4 py-3 text-right text-gray-400 text-sm">เดิมพัน</th>
                            <th className="px-4 py-3 text-center text-gray-400 text-sm">สถานะ</th>
                            <th className="px-4 py-3 text-center text-gray-400 text-sm">วันที่</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700/50">
                        {bets.map(bet => (
                            <tr key={bet.id} className="hover:bg-gray-700/30">
                                <td className="px-4 py-3">
                                    <p className="text-white font-medium">{bet.username}</p>
                                    <p className="text-gray-400 text-xs">{bet.phone}</p>
                                </td>
                                <td className="px-4 py-3">
                                    <p className="text-white">{bet.player1Name} vs {bet.player2Name}</p>
                                    <p className="text-gray-400 text-xs">{bet.tournament}</p>
                                </td>
                                <td className="px-4 py-3 text-center">
                                    <span className={`px-2 py-1 rounded text-xs font-medium ${bet.side === 'P1' ? 'bg-blue-500/20 text-blue-400' : 'bg-orange-500/20 text-orange-400'}`}>
                                        {bet.side === 'P1' ? bet.player1Name : bet.player2Name}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-right text-yellow-400 font-medium">{bet.stakeCoins?.toLocaleString()}</td>
                                <td className="px-4 py-3 text-center">
                                    <StatusBadge status={bet.status} />
                                </td>
                                <td className="px-4 py-3 text-center text-gray-400 text-sm">
                                    {new Date(bet.createdAt).toLocaleDateString('th-TH')}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

// Main Admin Dashboard Page
const AdminDashboardPage = ({ matches, onBack, onCreateMatch, onUpdateMatch, onAnnounceWinner, t }) => {
    const [activeView, setActiveView] = useState('dashboard');
    const [stats, setStats] = useState({});
    const [loading, setLoading] = useState(true);

    const loadStats = async () => {
        try {
            const data = await API.getAdminStats();
            setStats(data);
        } catch (err) {
            console.error(err);
        }
        setLoading(false);
    };

    useEffect(() => { loadStats(); }, []);

    const sidebarItems = [
        { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { id: 'users', icon: Users, label: 'สมาชิก' },
        { id: 'deposits', icon: ArrowDownCircle, label: 'เติมเงิน', badge: stats.deposits?.pending },
        { id: 'withdrawals', icon: ArrowUpCircle, label: 'ถอนเงิน', badge: stats.withdrawals?.pending },
        { id: 'bets', icon: History, label: 'ประวัติ Bets' },
        { id: 'matches', icon: Gamepad2, label: 'จัดการแมตช์' },
    ];

    const renderView = () => {
        switch (activeView) {
            case 'dashboard': return <DashboardOverview stats={stats} onRefresh={loadStats} />;
            case 'users': return <UserManagement />;
            case 'deposits': return <DepositManagement />;
            case 'withdrawals': return <WithdrawalManagement />;
            case 'bets': return <BetHistory matches={matches} />;
            case 'matches':
                return (
                    <AdminPanelView
                        matches={matches}
                        onCreateMatch={onCreateMatch}
                        onUpdateMatch={onUpdateMatch}
                        onAnnounceWinner={onAnnounceWinner}
                        t={t}
                    />
                );
            default: return null;
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex">
            {/* Sidebar */}
            <div className="w-64 bg-gray-900/80 border-r border-gray-700/50 flex flex-col">
                <div className="p-4 border-b border-gray-700/50">
                    <button onClick={onBack} className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
                        <ChevronLeft className="w-5 h-5" />
                        <span>กลับหน้าหลัก</span>
                    </button>
                </div>
                <div className="p-4">
                    <h1 className="text-xl font-bold text-white">🎱 Admin Panel</h1>
                    <p className="text-gray-500 text-sm mt-1">ระบบจัดการหลังบ้าน</p>
                </div>
                <nav className="flex-1 p-2">
                    {sidebarItems.map(item => (
                        <button
                            key={item.id}
                            onClick={() => setActiveView(item.id)}
                            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-left transition-all mb-1 ${activeView === item.id
                                ? 'bg-gradient-to-r from-green-600/20 to-blue-600/20 text-white border border-green-500/30'
                                : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                                }`}
                        >
                            <div className="flex items-center gap-3">
                                <item.icon className="w-5 h-5" />
                                <span>{item.label}</span>
                            </div>
                            {item.badge > 0 && (
                                <span className="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                                    {item.badge}
                                </span>
                            )}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Main content */}
            <div className="flex-1 p-6 overflow-auto">
                {renderView()}
            </div>
        </div>
    );
};

export default AdminDashboardPage;
