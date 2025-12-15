import React, { useState, useEffect } from 'react';
import { Bell, Check, CheckCheck, Trophy, DollarSign, Play, X } from 'lucide-react';
import API from '../api.js';

export const NotificationCenter = ({ isOpen, onClose, currentUserId }) => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (isOpen) {
            loadNotifications();
        }
    }, [isOpen]);

    const loadNotifications = async () => {
        try {
            const data = await API.getNotifications(currentUserId);
            setNotifications(data);
            setLoading(false);
        } catch (error) {
            console.error('Error loading notifications:', error);
            setLoading(false);
        }
    };

    const handleMarkRead = async (notificationId) => {
        try {
            await API.markNotificationRead(notificationId);
            setNotifications(notifications.map(n =>
                n.id === notificationId ? { ...n, read: true } : n
            ));
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    };

    const handleMarkAllRead = async () => {
        try {
            await API.markAllNotificationsRead(currentUserId);
            setNotifications(notifications.map(n => ({ ...n, read: true })));
        } catch (error) {
            console.error('Error marking all notifications as read:', error);
        }
    };

    const unreadCount = notifications.filter(n => !n.read).length;

    if (!isOpen) return null;

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/50 z-40 animate-fade-in"
                onClick={onClose}
            ></div>

            {/* Panel */}
            <div className="fixed right-0 top-0 h-full w-full md:w-96 bg-slate-900 border-l border-slate-700 z-50 shadow-2xl animate-slide-in-right flex flex-col">
                {/* Header */}
                <div className="bg-slate-800 border-b border-slate-700 p-4">
                    <div className="flex justify-between items-center mb-3">
                        <div className="flex items-center gap-2">
                            <Bell size={20} className="text-green-400" />
                            <h2 className="font-bold text-lg text-white">การแจ้งเตือน</h2>
                            {unreadCount > 0 && (
                                <span className="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full font-bold">
                                    {unreadCount}
                                </span>
                            )}
                        </div>
                        <button
                            onClick={onClose}
                            className="p-1 hover:bg-slate-700 rounded transition"
                        >
                            <X size={20} className="text-slate-400" />
                        </button>
                    </div>

                    {unreadCount > 0 && (
                        <button
                            onClick={handleMarkAllRead}
                            className="text-xs text-green-400 hover:text-green-300 flex items-center gap-1"
                        >
                            <CheckCheck size={14} />
                            อ่านทั้งหมดแล้ว
                        </button>
                    )}
                </div>

                {/* Notifications List */}
                <div className="flex-1 overflow-y-auto">
                    {loading ? (
                        <div className="flex items-center justify-center h-full">
                            <div className="text-slate-400">Loading...</div>
                        </div>
                    ) : notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-slate-500">
                            <Bell size={48} className="mb-2 opacity-50" />
                            <div>ไม่มีการแจ้งเตือน</div>
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-800">
                            {notifications.map(notification => (
                                <NotificationItem
                                    key={notification.id}
                                    notification={notification}
                                    onMarkRead={handleMarkRead}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

const NotificationItem = ({ notification, onMarkRead }) => {
    const getIcon = () => {
        switch (notification.type) {
            case 'BET_WON':
                return <Trophy size={20} className="text-green-400" />;
            case 'BET_LOST':
                return <Trophy size={20} className="text-red-400" />;
            case 'MATCH_START':
                return <Play size={20} className="text-blue-400" />;
            case 'TOPUP_SUCCESS':
                return <DollarSign size={20} className="text-green-400" />;
            default:
                return <Bell size={20} className="text-slate-400" />;
        }
    };

    const getTimeAgo = (date) => {
        const seconds = Math.floor((new Date() - new Date(date)) / 1000);

        if (seconds < 60) return 'เมื่อสักครู่';
        if (seconds < 3600) return `${Math.floor(seconds / 60)} นาทีที่แล้ว`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)} ชั่วโมงที่แล้ว`;
        return `${Math.floor(seconds / 86400)} วันที่แล้ว`;
    };

    return (
        <div
            className={`p-4 hover:bg-slate-800/50 transition cursor-pointer ${!notification.read ? 'bg-slate-800/30' : ''
                }`}
            onClick={() => !notification.read && onMarkRead(notification.id)}
        >
            <div className="flex gap-3">
                {/* Icon */}
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center">
                    {getIcon()}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                        <div className="font-bold text-sm text-white">{notification.title}</div>
                        {!notification.read && (
                            <div className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0 mt-1"></div>
                        )}
                    </div>
                    <div className="text-xs text-slate-400 mb-2">{notification.message}</div>
                    <div className="text-[10px] text-slate-500">{getTimeAgo(notification.createdAt)}</div>
                </div>
            </div>
        </div>
    );
};

// Notification Badge Component for Navbar
export const NotificationBadge = ({ count }) => {
    if (count === 0) return null;

    return (
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
            {count > 9 ? '9+' : count}
        </span>
    );
};
