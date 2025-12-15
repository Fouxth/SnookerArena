import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import API, { messages } from './api.js';
import { Navbar } from './components/Navbar.jsx';
import { LobbyView } from './components/LobbyView.jsx';
import { MatchRoomView } from './components/MatchRoomView.jsx';
import { AdminPanelView } from './components/AdminPanelView.jsx';
import AdminDashboardPage from './components/AdminDashboardPage.jsx';
import { ProfileView } from './components/ProfileView.jsx';
import { NotificationCenter } from './components/NotificationCenter.jsx';
import { HelpView } from './components/HelpView.jsx';
import { BettingModal } from './components/BettingModal.jsx';
import { WalletModal } from './components/WalletModal.jsx';
import { ProfileModal } from './components/ProfileModal.jsx';
import { WinnerModal } from './components/WinnerModal.jsx';
import { LoginView, RegisterView } from './components/AuthViews.jsx';
import { TermsView } from './components/TermsView.jsx';

const App = () => {
    const location = useLocation();
    const navigate = useNavigate();

    // ========== STATE ==========
    const [view, setView] = useState(() => {
        // Initialize from URL path
        if (location.pathname === '/admin') return 'admin-dashboard';
        return 'lobby';
    });
    const [selectedMatchId, setSelectedMatchId] = useState(null);
    const [uiLanguage, setUiLanguage] = useState('th');
    const [showNotifications, setShowNotifications] = useState(false);
    const [unreadNotifications, setUnreadNotifications] = useState(0);
    const [authView, setAuthView] = useState('login'); // 'login' | 'register'
    const [isLoading, setIsLoading] = useState(true);

    const [user, setUser] = useState(null);
    const [matches, setMatches] = useState([]);
    const [activityLog, setActivityLog] = useState([]);
    const [betEntries, setBetEntries] = useState([]);

    // Modals
    const [modals, setModals] = useState({
        betting: false,
        wallet: false,
        profile: false,
        winner: false
    });
    const [bettingData, setBettingData] = useState(null);
    const [winnerData, setWinnerData] = useState(null);

    // ========== TRANSLATION HELPER ==========
    const t = (key) => messages[uiLanguage][key] || key;

    // ========== DISABLE DEVTOOLS FOR NON-ADMIN ==========
    useEffect(() => {
        const isAdmin = user?.role === 'admin';

        const handleKeyDown = (e) => {
            // Block F12
            if (e.key === 'F12') {
                if (!isAdmin) {
                    e.preventDefault();
                    return false;
                }
            }
            // Block Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C (DevTools shortcuts)
            if (e.ctrlKey && e.shiftKey && ['I', 'J', 'C'].includes(e.key.toUpperCase())) {
                if (!isAdmin) {
                    e.preventDefault();
                    return false;
                }
            }
            // Block Ctrl+U (View Source)
            if (e.ctrlKey && e.key.toUpperCase() === 'U') {
                if (!isAdmin) {
                    e.preventDefault();
                    return false;
                }
            }
        };

        const handleContextMenu = (e) => {
            if (!isAdmin) {
                e.preventDefault();
                return false;
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        document.addEventListener('contextmenu', handleContextMenu);

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('contextmenu', handleContextMenu);
        };
    }, [user?.role]);

    // ========== URL SYNC ==========
    useEffect(() => {
        // Sync URL with view state
        if (view === 'admin-dashboard' && location.pathname !== '/admin') {
            navigate('/admin');
        } else if (view !== 'admin-dashboard' && location.pathname === '/admin') {
            navigate('/');
        }
    }, [view, location.pathname, navigate]);

    // Handle browser back/forward
    useEffect(() => {
        if (location.pathname === '/admin' && user?.role === 'admin') {
            setView('admin-dashboard');
        } else if (location.pathname === '/' && view === 'admin-dashboard') {
            setView('lobby');
        }
    }, [location.pathname]);

    // ========== INIT ==========
    useEffect(() => {
        loadInitialData();
    }, []);

    const loadInitialData = async () => {
        try {
            // Check if user is authenticated
            if (API.isAuthenticated()) {
                const userData = await API.getUser();
                if (!userData.isGuest) {
                    setUser(userData);
                    const matchesData = await API.getMatches();
                    const historyData = await API.getHistory();
                    const betEntriesData = await API.getBetEntries();
                    const notifications = await API.getNotifications();

                    setMatches(matchesData);
                    setActivityLog(historyData);
                    setBetEntries(betEntriesData);
                    setUnreadNotifications(notifications.filter(n => !n.read).length);
                } else {
                    // Load matches even for guest
                    const matchesData = await API.getMatches();
                    setMatches(matchesData);
                }
            } else {
                // Load matches even for guest
                const matchesData = await API.getMatches();
                setMatches(matchesData);
            }
        } catch (error) {
            console.error('Load data error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleLogin = async (email, password) => {
        const result = await API.login(email, password);
        setUser(result.user);
        await loadInitialData();
    };

    const handleRegister = async (registrationData) => {
        const result = await API.register(registrationData);
        setUser(result.user);
        await loadInitialData();
    };

    const handleLogout = async () => {
        await API.logout();
        setUser(null);
        setView('lobby');
    };

    // ========== ACTIONS ==========
    const handleEnterMatch = (matchId) => {
        setSelectedMatchId(matchId);
        const match = matches.find(m => m.id === matchId);

        if (match && match.status === 'ENDED' && match.winnerSide) {
            // Find user's bet for this match
            const userBet = betEntries.find(b => b.matchId === matchId);

            setWinnerData({
                name: match.winnerSide === 'P1' ? match.player1Name : match.player2Name,
                avatar: match.winnerSide === 'P1' ? match.player1Avatar : match.player2Avatar,
                score: `${match.scorePlayer1} - ${match.scorePlayer2}`,
                // User's bet info
                userBet: userBet ? {
                    side: userBet.side,
                    sideName: userBet.side === 'P1' ? match.player1Name : match.player2Name,
                    stakeCoins: userBet.stakeCoins,
                    status: userBet.status,
                    odds: userBet.priceFractionSnapshot,
                    isFav: userBet.favSideAtBet === userBet.side,
                    winnings: userBet.status === 'WON' ? userBet.stakeCoins * (
                        userBet.favSideAtBet === userBet.side
                            ? 1
                            : parseFloat(userBet.priceFractionSnapshot.split('/')[0]) / parseFloat(userBet.priceFractionSnapshot.split('/')[1])
                    ) : 0
                } : null
            });
            setModals(prev => ({ ...prev, winner: true }));
        }

        setView('match');
    };

    const handlePlaceBet = async (stakeCoins, overrideData = null) => {
        const data = overrideData || bettingData;
        if (!data) return;

        try {
            const result = await API.placeBet(data.matchId, data.side, stakeCoins);
            setUser(result.user);

            // Reload activity log and bet entries
            const historyData = await API.getHistory();
            setActivityLog(historyData);

            // Reload bet entries
            const betEntriesData = await API.getBetEntries();
            setBetEntries(betEntriesData);

            setModals(prev => ({ ...prev, betting: false }));
            setBettingData(null);
        } catch (error) {
            alert(error.message);
        }
    };

    const handleTopUp = async (amountCoins) => {
        try {
            const result = await API.topUp(amountCoins);
            setUser(result.user);

            const historyData = await API.getHistory();
            setActivityLog(historyData);

            setModals(prev => ({ ...prev, topUp: false }));
        } catch (error) {
            alert(error.message);
        }
    };

    const handleCreateMatch = async (matchData) => {
        try {
            const newMatch = await API.createMatch(matchData);
            const matchesData = await API.getMatches();
            setMatches(matchesData);
        } catch (error) {
            alert(error.message);
        }
    };

    const handleUpdateMatch = async (matchId, updates) => {
        try {
            await API.updateMatch(matchId, updates);
            const matchesData = await API.getMatches();
            setMatches(matchesData);
        } catch (error) {
            alert(error.message);
        }
    };

    const handleAnnounceWinner = async (matchId, winnerSide) => {
        try {
            const result = await API.announceWinner(matchId, winnerSide);
            const matchesData = await API.getMatches();
            setMatches(matchesData);
            setUser(result.user);

            const historyData = await API.getHistory();
            setActivityLog(historyData);

            // Reload bet entries to show updated status
            const betEntriesData = await API.getBetEntries();
            setBetEntries(betEntriesData);

            // Show winner modal if user is viewing this match
            if (selectedMatchId === matchId) {
                const match = result.match;
                setWinnerData({
                    name: match.winnerSide === 'P1' ? match.player1Name : match.player2Name,
                    avatar: match.winnerSide === 'P1' ? match.player1Avatar : match.player2Avatar,
                    score: `${match.scorePlayer1} - ${match.scorePlayer2}`
                });
                setModals(prev => ({ ...prev, winner: true }));
            }
        } catch (error) {
            alert(error.message);
        }
    };

    // ========== RENDER ==========
    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <div className="text-white text-xl">Loading...</div>
                </div>
            </div>
        );
    }

    // Not authenticated - show login/register
    if (!user) {
        if (authView === 'register') {
            return (
                <RegisterView
                    onRegister={handleRegister}
                    onSwitchToLogin={() => setAuthView('login')}
                    t={t}
                />
            );
        }
        return (
            <LoginView
                onLogin={handleLogin}
                onSwitchToRegister={() => setAuthView('register')}
                t={t}
            />
        );
    }

    const activeMatch = matches.find(m => m.id === selectedMatchId);

    // Render Admin Dashboard full-screen (without Navbar)
    if (view === 'admin-dashboard') {
        return (
            <AdminDashboardPage
                matches={matches}
                onBack={() => setView('lobby')}
                onCreateMatch={handleCreateMatch}
                onUpdateMatch={handleUpdateMatch}
                onAnnounceWinner={handleAnnounceWinner}
                t={t}
            />
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
            <Navbar
                user={user}
                onNavigate={setView}
                currentView={view}
                onOpenWallet={() => setModals(prev => ({ ...prev, wallet: true }))}
                onOpenNotifications={() => setShowNotifications(true)}
                onOpenProfile={() => setModals(prev => ({ ...prev, profile: true }))}
                unreadNotifications={unreadNotifications}
                uiLanguage={uiLanguage}
                onSetLanguage={setUiLanguage}
                onLogout={handleLogout}
                t={t}
            />

            <main className="container mx-auto px-4 py-6 max-w-6xl">
                {view === 'lobby' && (
                    <LobbyView matches={matches} onEnterMatch={handleEnterMatch} t={t} />
                )}

                {view === 'match' && activeMatch && (
                    <MatchRoomView
                        match={activeMatch}
                        onBack={() => setView('lobby')}
                        onOpenBet={(data) => {
                            if (data.quickAmount) {
                                handlePlaceBet(data.quickAmount, data);
                            } else {
                                setBettingData(data);
                                setModals(prev => ({ ...prev, betting: true }));
                            }
                        }}
                        betEntries={betEntries}
                        userBalance={user?.coins || 0}
                        t={t}
                    />
                )}

                {view === 'admin' && (
                    <AdminPanelView
                        matches={matches}
                        onCreateMatch={handleCreateMatch}
                        onUpdateMatch={handleUpdateMatch}
                        onAnnounceWinner={handleAnnounceWinner}
                        t={t}
                    />
                )}

                {view === 'profile' && (
                    <ProfileView
                        onBack={() => setView('lobby')}
                        t={t}
                    />
                )}

                {view === 'help' && (
                    <HelpView
                        onBack={() => setView('lobby')}
                        t={t}
                    />
                )}

                {view === 'terms' && (
                    <TermsView
                        onBack={() => setView('lobby')}
                        t={t}
                    />
                )}
            </main>

            {/* Notification Center */}
            <NotificationCenter
                isOpen={showNotifications}
                onClose={() => {
                    setShowNotifications(false);
                    // Reload unread count
                    API.getNotifications().then(notifications => {
                        setUnreadNotifications(notifications.filter(n => !n.read).length);
                    });
                }}
                currentUserId={user.id}
            />

            {/* MODALS */}
            {modals.betting && bettingData && (
                <BettingModal
                    data={bettingData}
                    userBalance={user.coins}
                    onConfirm={handlePlaceBet}
                    onClose={() => {
                        setModals(prev => ({ ...prev, betting: false }));
                        setBettingData(null);
                    }}
                    t={t}
                />
            )}

            {modals.wallet && (
                <WalletModal
                    isOpen={modals.wallet}
                    onClose={() => setModals(prev => ({ ...prev, wallet: false }))}
                    userCoins={user.coins}
                    onCoinsUpdate={loadUserData}
                />
            )}

            {modals.profile && (
                <ProfileModal
                    isOpen={modals.profile}
                    onClose={() => setModals(prev => ({ ...prev, profile: false }))}
                    onLogout={handleLogout}
                />
            )}

            {modals.winner && winnerData && view === 'match' && (
                <WinnerModal
                    winner={winnerData}
                    onClose={() => {
                        setModals(prev => ({ ...prev, winner: false }));
                        setWinnerData(null);
                    }}
                    t={t}
                />
            )}
        </div>
    );
};

export default App;
