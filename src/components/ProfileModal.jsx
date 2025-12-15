import React, { useState, useEffect } from 'react';
import { X, LogOut, Coins, Award, TrendingUp, Phone, CreditCard, User } from 'lucide-react';
import API from '../api.js';

export const ProfileModal = ({ isOpen, onClose, onLogout }) => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (isOpen) {
            loadProfile();
        }
    }, [isOpen]);

    const loadProfile = async () => {
        try {
            const data = await API.getUserProfile();
            setProfile(data);
            setLoading(false);
        } catch (error) {
            console.error('Error loading profile:', error);
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-sm overflow-hidden animate-fade-in">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-slate-700">
                    <h2 className="text-lg font-bold text-white">ผู้ใช้</h2>
                    <button
                        onClick={onClose}
                        className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
                    >
                        <X size={20} />
                    </button>
                </div>

                {loading ? (
                    <div className="p-8 text-center">
                        <div className="animate-spin w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full mx-auto"></div>
                    </div>
                ) : profile ? (
                    <div className="p-6">
                        {/* Avatar */}
                        <div className="flex flex-col items-center mb-6">
                            <img
                                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.id || profile.phone || 'user'}`}
                                alt={profile.username}
                                className="w-20 h-20 rounded-full border-4 border-slate-700 bg-slate-700 mb-3"
                            />
                        </div>

                        {/* Info Table */}
                        <div className="space-y-3 mb-6">
                            <div className="flex justify-between items-center py-2 border-b border-slate-800">
                                <span className="text-slate-400 flex items-center gap-2">
                                    <User size={16} /> ผู้ใช้
                                </span>
                                <span className="text-white font-bold">{profile.username}</span>
                            </div>

                            <div className="flex justify-between items-center py-2 border-b border-slate-800">
                                <span className="text-slate-400 flex items-center gap-2">
                                    <Coins size={16} /> เครดิตคงเหลือ
                                </span>
                                <span className="text-green-400 font-bold">{profile.coins?.toLocaleString()} เหรียญ</span>
                            </div>

                            <div className="flex justify-between items-center py-2 border-b border-slate-800">
                                <span className="text-slate-400 flex items-center gap-2">
                                    <Award size={16} /> แต้มรางวัล
                                </span>
                                <span className="text-yellow-400 font-bold">{profile.rewardPoints?.toLocaleString() || 0}</span>
                            </div>

                            <div className="flex justify-between items-center py-2 border-b border-slate-800">
                                <span className="text-slate-400 flex items-center gap-2">
                                    <TrendingUp size={16} /> สถิติ
                                </span>
                                <span className="text-white">
                                    <span className="text-green-400">{profile.wonBets || 0} ชนะ</span> / <span className="text-red-400">{profile.lostBets || 0} แพ้</span>
                                </span>
                            </div>

                            {profile.bank && (
                                <div className="flex justify-between items-center py-2 border-b border-slate-800">
                                    <span className="text-slate-400 flex items-center gap-2">
                                        <CreditCard size={16} /> บัญชีธนาคาร
                                    </span>
                                    <span className="text-white text-right text-sm">
                                        {profile.bank}<br />
                                        <span className="text-slate-400">{profile.bankAccountNumber}</span>
                                    </span>
                                </div>
                            )}

                            {profile.phone && (
                                <div className="flex justify-between items-center py-2 border-b border-slate-800">
                                    <span className="text-slate-400 flex items-center gap-2">
                                        <Phone size={16} /> เบอร์โทรศัพท์
                                    </span>
                                    <span className="text-white font-mono">{profile.phone}</span>
                                </div>
                            )}

                            {profile.referralCode && (
                                <div className="flex justify-between items-center py-2">
                                    <span className="text-slate-400">รหัสแนะนำ</span>
                                    <span className="text-green-400 font-mono font-bold">@{profile.referralCode}</span>
                                </div>
                            )}
                        </div>

                        {/* Logout Button */}
                        <button
                            onClick={() => {
                                onClose();
                                onLogout();
                            }}
                            className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg transition flex items-center justify-center gap-2"
                        >
                            <LogOut size={18} />
                            ออกจากระบบ
                        </button>
                    </div>
                ) : (
                    <div className="p-8 text-center text-slate-400">
                        ไม่สามารถโหลดข้อมูลได้
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProfileModal;
