import React, { useState, useEffect } from 'react';
import { X, ArrowDownCircle, ArrowUpCircle, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import API from '../api.js';

export const WalletModal = ({ isOpen, onClose, userCoins, onCoinsUpdate }) => {
    const [activeTab, setActiveTab] = useState('deposit');
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(false);
    const [transactions, setTransactions] = useState([]);
    const [withdrawals, setWithdrawals] = useState([]);

    const quickAmounts = [10, 30, 50, 100, 200, 500];

    useEffect(() => {
        if (isOpen) {
            loadTransactions();
            loadWithdrawals();
        }
    }, [isOpen, activeTab]);

    const loadTransactions = async () => {
        try {
            const data = await API.getTransactionHistory();
            setTransactions(data.filter(t => t.type === 'TOPUP'));
        } catch (error) {
            console.error('Error loading transactions:', error);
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

    const handleDeposit = async () => {
        const value = parseInt(amount);
        if (!value || value < 10) {
            alert('ขั้นต่ำ 10 เหรียญ');
            return;
        }
        setLoading(true);
        try {
            await API.topUpCoins(value);
            if (onCoinsUpdate) onCoinsUpdate();
            setAmount('');
            loadTransactions();
            alert('เติมเงินสำเร็จ!');
        } catch (error) {
            alert('เกิดข้อผิดพลาด');
        }
        setLoading(false);
    };

    const handleWithdraw = async () => {
        const value = parseInt(amount);
        if (!value || value < 100) {
            alert('ถอนขั้นต่ำ 100 เหรียญ');
            return;
        }
        if (value > userCoins) {
            alert('เหรียญไม่เพียงพอ');
            return;
        }
        setLoading(true);
        try {
            await API.createWithdrawal(value);
            if (onCoinsUpdate) onCoinsUpdate();
            setAmount('');
            loadWithdrawals();
            alert('ส่งคำขอถอนเงินสำเร็จ!');
        } catch (error) {
            alert('เกิดข้อผิดพลาด');
        }
        setLoading(false);
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'SUCCESS':
            case 'APPROVED':
                return <CheckCircle size={14} className="text-green-400" />;
            case 'PENDING':
                return <Clock size={14} className="text-yellow-400" />;
            case 'FAILED':
            case 'REJECTED':
                return <XCircle size={14} className="text-red-400" />;
            default:
                return <AlertCircle size={14} className="text-slate-400" />;
        }
    };

    const getStatusText = (status) => {
        const statusMap = {
            'SUCCESS': 'สำเร็จ',
            'APPROVED': 'สำเร็จ',
            'PENDING': 'รอดำเนินการ',
            'FAILED': 'ล้มเหลว',
            'REJECTED': 'ปฏิเสธ'
        };
        return statusMap[status] || status;
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md max-h-[90vh] overflow-hidden animate-fade-in">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-slate-700">
                    <div className="flex gap-2">
                        <button
                            onClick={() => setActiveTab('deposit')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition ${activeTab === 'deposit'
                                    ? 'bg-green-600 text-white'
                                    : 'bg-slate-800 text-slate-400 hover:text-white'
                                }`}
                        >
                            <ArrowDownCircle size={18} />
                            ฝาก
                        </button>
                        <button
                            onClick={() => setActiveTab('withdraw')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition ${activeTab === 'withdraw'
                                    ? 'bg-red-600 text-white'
                                    : 'bg-slate-800 text-slate-400 hover:text-white'
                                }`}
                        >
                            <ArrowUpCircle size={18} />
                            ถอน
                        </button>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-4 overflow-y-auto max-h-[calc(90vh-80px)]">
                    {activeTab === 'deposit' ? (
                        <>
                            {/* Quick Amount Buttons */}
                            <div className="grid grid-cols-3 gap-2 mb-4">
                                {quickAmounts.map((amt) => (
                                    <button
                                        key={amt}
                                        onClick={() => setAmount(amt.toString())}
                                        className={`py-3 rounded-lg font-bold transition ${amount === amt.toString()
                                                ? 'bg-green-600 text-white'
                                                : 'bg-slate-800 text-white hover:bg-slate-700'
                                            }`}
                                    >
                                        {amt}
                                    </button>
                                ))}
                            </div>

                            {/* Custom Amount */}
                            <div className="mb-4">
                                <label className="text-slate-400 text-sm mb-2 block">กรอกยอดเอง</label>
                                <input
                                    type="number"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    placeholder="0"
                                    className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-white text-center text-xl font-bold focus:border-green-500 outline-none"
                                />
                            </div>

                            {/* Deposit Button */}
                            <button
                                onClick={handleDeposit}
                                disabled={loading || !amount}
                                className="w-full py-3 bg-green-600 hover:bg-green-500 text-white font-bold rounded-lg transition disabled:opacity-50"
                            >
                                {loading ? 'กำลังดำเนินการ...' : 'ยืนยัน'}
                            </button>

                            {/* Info Text */}
                            <p className="text-center text-green-400 text-xs mt-4">
                                กรุณาโอนเงินตามจำนวนฝากก่อนกดยืนยัน<br />
                                ติดต่อสอบถามเพิ่มเติม
                            </p>

                            {/* Transaction History */}
                            <div className="mt-6">
                                <h3 className="text-slate-400 text-sm font-bold mb-3">ประวัติการฝาก</h3>
                                <div className="space-y-2 max-h-48 overflow-y-auto">
                                    {transactions.length === 0 ? (
                                        <p className="text-slate-500 text-center text-sm py-4">ไม่มีประวัติ</p>
                                    ) : (
                                        <table className="w-full text-sm">
                                            <thead>
                                                <tr className="text-slate-400 border-b border-slate-700">
                                                    <th className="pb-2 text-left font-normal">ทำรายการเมื่อ</th>
                                                    <th className="pb-2 text-center font-normal">จำนวน</th>
                                                    <th className="pb-2 text-right font-normal">สถานะ</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {transactions.slice(0, 10).map((tx) => (
                                                    <tr key={tx.id} className="border-b border-slate-800">
                                                        <td className="py-2 text-slate-300">
                                                            {new Date(tx.createdAt).toLocaleDateString('th-TH')} {new Date(tx.createdAt).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
                                                        </td>
                                                        <td className="py-2 text-center text-green-400 font-bold">
                                                            +{tx.amount?.toLocaleString()}
                                                        </td>
                                                        <td className="py-2 text-right">
                                                            <span className="flex items-center justify-end gap-1 text-green-400">
                                                                {getStatusIcon(tx.status)}
                                                                {getStatusText(tx.status)}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    )}
                                </div>
                            </div>
                        </>
                    ) : (
                        <>
                            {/* Withdraw Info */}
                            <p className="text-slate-400 text-sm mb-4">
                                ระบุจำนวนเงินถอน <span className="text-green-400">ต่ำสุด 100.00</span> สูงสุด <span className="text-green-400">{userCoins?.toLocaleString() || 0}</span>
                            </p>

                            {/* Amount Input */}
                            <div className="mb-4">
                                <input
                                    type="number"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    placeholder="ระบุจำนวนเงินถอน"
                                    className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-white focus:border-red-500 outline-none"
                                />
                            </div>

                            {/* Withdraw Button */}
                            <button
                                onClick={handleWithdraw}
                                disabled={loading || !amount}
                                className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg transition disabled:opacity-50 mb-4"
                            >
                                {loading ? 'กำลังดำเนินการ...' : 'แจ้งถอน'}
                            </button>

                            {/* Info */}
                            <p className="text-center text-blue-400 text-xs mb-6">
                                ติดต่อสอบถามเพิ่มเติม
                            </p>

                            {/* Withdrawal History */}
                            <div>
                                <h3 className="text-slate-400 text-sm font-bold mb-3">ประวัติการถอน</h3>
                                <div className="space-y-2 max-h-48 overflow-y-auto">
                                    {withdrawals.length === 0 ? (
                                        <p className="text-slate-500 text-center text-sm py-4">ไม่มีประวัติ</p>
                                    ) : (
                                        <table className="w-full text-sm">
                                            <thead>
                                                <tr className="text-slate-400 border-b border-slate-700">
                                                    <th className="pb-2 text-left font-normal">ทำรายการเมื่อ</th>
                                                    <th className="pb-2 text-center font-normal">จำนวน</th>
                                                    <th className="pb-2 text-right font-normal">สถานะ</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {withdrawals.slice(0, 10).map((wd) => (
                                                    <tr key={wd.id} className="border-b border-slate-800">
                                                        <td className="py-2 text-slate-300">
                                                            {new Date(wd.createdAt).toLocaleDateString('th-TH')} {new Date(wd.createdAt).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
                                                        </td>
                                                        <td className="py-2 text-center text-red-400 font-bold">
                                                            -{wd.amount?.toLocaleString()}
                                                        </td>
                                                        <td className="py-2 text-right">
                                                            <span className="flex items-center justify-end gap-1">
                                                                {getStatusIcon(wd.status)}
                                                                {getStatusText(wd.status)}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    )}
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default WalletModal;
