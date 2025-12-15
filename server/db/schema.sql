-- SnookerArena Database Schema

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    phone TEXT UNIQUE,
    password_hash TEXT NOT NULL,
    coins INTEGER DEFAULT 1000,
    reward_points INTEGER DEFAULT 0,
    role TEXT DEFAULT 'user' CHECK(role IN ('user', 'admin', 'banned')),
    avatar_url TEXT,
    bank TEXT,
    bank_account_number TEXT,
    bank_account_name TEXT,
    referral_code TEXT UNIQUE,
    referred_by TEXT,
    referral_earnings INTEGER DEFAULT 0,
    how_did_you_hear TEXT,
    total_bets INTEGER DEFAULT 0,
    won_bets INTEGER DEFAULT 0,
    lost_bets INTEGER DEFAULT 0,
    total_staked INTEGER DEFAULT 0,
    total_won INTEGER DEFAULT 0,
    last_ip TEXT,
    last_device TEXT,
    last_login_at DATETIME,
    suspicious_score INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Matches table
CREATE TABLE IF NOT EXISTS matches (
    id TEXT PRIMARY KEY,
    tournament TEXT NOT NULL,
    player1_name TEXT NOT NULL,
    player1_avatar TEXT,
    player2_name TEXT NOT NULL,
    player2_avatar TEXT,
    status TEXT DEFAULT 'UPCOMING' CHECK(status IN ('UPCOMING', 'LIVE', 'ENDED')),
    score_player1 INTEGER DEFAULT 1,
    score_player2 INTEGER DEFAULT 0,
    price_fraction TEXT DEFAULT '5/4',
    fav_side TEXT DEFAULT 'P1' CHECK(fav_side IN ('P1', 'P2')),
    live_url TEXT,
    total_games INTEGER DEFAULT 9,
    start_time TEXT,
    betting_locked INTEGER DEFAULT 0,
    winner_side TEXT CHECK(winner_side IN ('P1', 'P2', NULL)),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Bet entries table
CREATE TABLE IF NOT EXISTS bet_entries (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    match_id TEXT NOT NULL,
    side TEXT NOT NULL CHECK(side IN ('P1', 'P2')),
    stake_coins INTEGER NOT NULL,
    price_fraction_snapshot TEXT NOT NULL,
    fav_side_at_bet TEXT NOT NULL,
    status TEXT DEFAULT 'PENDING' CHECK(status IN ('PENDING', 'WON', 'LOST', 'CANCELLED')),
    reward_points_awarded INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    settled_at DATETIME,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (match_id) REFERENCES matches(id)
);

-- Transactions table
CREATE TABLE IF NOT EXISTS transactions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('TOPUP', 'WITHDRAW', 'BET', 'WIN', 'BONUS', 'CASHBACK', 'REFERRAL')),
    amount INTEGER NOT NULL,
    status TEXT DEFAULT 'PENDING' CHECK(status IN ('PENDING', 'SUCCESS', 'FAILED')),
    payment_ref TEXT,
    slip_url TEXT,
    description TEXT,
    ip_address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    processed_at DATETIME,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    read INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Withdrawal requests table
CREATE TABLE IF NOT EXISTS withdrawal_requests (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    amount INTEGER NOT NULL,
    bank TEXT NOT NULL,
    bank_account_number TEXT NOT NULL,
    bank_account_name TEXT NOT NULL,
    status TEXT DEFAULT 'PENDING' CHECK(status IN ('PENDING', 'APPROVED', 'REJECTED')),
    admin_note TEXT,
    processed_by TEXT,
    ip_address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    processed_at DATETIME,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Activity logs table (Security)
CREATE TABLE IF NOT EXISTS user_activity_logs (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    action TEXT NOT NULL,
    details TEXT,
    ip_address TEXT,
    device_info TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Promotions table
CREATE TABLE IF NOT EXISTS promotions (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    type TEXT NOT NULL CHECK(type IN ('WELCOME', 'CASHBACK', 'DEPOSIT', 'CUSTOM')),
    bonus_amount INTEGER DEFAULT 0,
    bonus_percent INTEGER DEFAULT 0,
    min_deposit INTEGER DEFAULT 0,
    max_bonus INTEGER DEFAULT 0,
    start_date DATETIME,
    end_date DATETIME,
    is_active INTEGER DEFAULT 1,
    usage_limit INTEGER DEFAULT 0,
    times_used INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- User promotions (claimed promotions)
CREATE TABLE IF NOT EXISTS user_promotions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    promotion_id TEXT NOT NULL,
    bonus_received INTEGER NOT NULL,
    claimed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (promotion_id) REFERENCES promotions(id)
);

-- Referral earnings log
CREATE TABLE IF NOT EXISTS referral_earnings (
    id TEXT PRIMARY KEY,
    referrer_id TEXT NOT NULL,
    referred_id TEXT NOT NULL,
    bet_id TEXT,
    commission_amount INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (referrer_id) REFERENCES users(id),
    FOREIGN KEY (referred_id) REFERENCES users(id)
);

-- Suspicious alerts table
CREATE TABLE IF NOT EXISTS suspicious_alerts (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    alert_type TEXT NOT NULL,
    description TEXT,
    severity TEXT DEFAULT 'LOW' CHECK(severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    is_resolved INTEGER DEFAULT 0,
    resolved_by TEXT,
    resolved_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_bet_entries_user ON bet_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_bet_entries_match ON bet_entries(match_id);
CREATE INDEX IF NOT EXISTS idx_transactions_user ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_withdrawal_requests_user ON withdrawal_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_withdrawal_requests_status ON withdrawal_requests(status);
CREATE INDEX IF NOT EXISTS idx_activity_logs_user ON user_activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_action ON user_activity_logs(action);
CREATE INDEX IF NOT EXISTS idx_suspicious_alerts_user ON suspicious_alerts(user_id);
CREATE INDEX IF NOT EXISTS idx_referral_earnings_referrer ON referral_earnings(referrer_id);

