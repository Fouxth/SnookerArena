-- Migration: Add new columns and tables for security, referrals, promotions

-- Add new columns to users table
ALTER TABLE users ADD COLUMN last_ip TEXT;
ALTER TABLE users ADD COLUMN last_device TEXT;
ALTER TABLE users ADD COLUMN last_login_at DATETIME;
ALTER TABLE users ADD COLUMN suspicious_score INTEGER DEFAULT 0;
ALTER TABLE users ADD COLUMN referral_earnings INTEGER DEFAULT 0;

-- Add new columns to transactions table
ALTER TABLE transactions ADD COLUMN slip_url TEXT;
ALTER TABLE transactions ADD COLUMN ip_address TEXT;

-- Add new columns to withdrawal_requests table
ALTER TABLE withdrawal_requests ADD COLUMN ip_address TEXT;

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
CREATE INDEX IF NOT EXISTS idx_activity_logs_user ON user_activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_action ON user_activity_logs(action);
CREATE INDEX IF NOT EXISTS idx_suspicious_alerts_user ON suspicious_alerts(user_id);
CREATE INDEX IF NOT EXISTS idx_referral_earnings_referrer ON referral_earnings(referrer_id);
