import { Router } from 'express';
import bcrypt from 'bcryptjs';
import db, { generateId } from '../db/database.js';
import { generateToken, authenticateToken } from '../middleware/auth.js';

const router = Router();

// Helper to get IP from request
const getClientIp = (req) => {
    return req.headers['x-forwarded-for']?.split(',')[0] ||
        req.headers['x-real-ip'] ||
        req.connection?.remoteAddress ||
        req.ip || 'unknown';
};

// Helper to get device info from request
const getDeviceInfo = (req) => {
    return req.headers['user-agent'] || 'unknown';
};

// Helper to log activity
const logActivity = (userId, action, details, ipAddress, deviceInfo) => {
    const id = generateId('log-');
    try {
        db.prepare(`
            INSERT INTO user_activity_logs (id, user_id, action, details, ip_address, device_info)
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(id, userId, action, details, ipAddress, deviceInfo);
    } catch (e) {
        console.error('Log activity error:', e);
    }
};

// Generate unique referral code
const generateReferralCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
};

// Register
router.post('/register', (req, res) => {
    try {
        const {
            username,
            email,
            phone,
            password,
            referralCode,
            bank,
            bankAccountNumber,
            bankAccountName,
            howDidYouHear
        } = req.body;

        const clientIp = getClientIp(req);
        const deviceInfo = getDeviceInfo(req);

        if (!phone || !password) {
            return res.status(400).json({ error: 'Phone and password are required' });
        }

        // Check if user exists by phone or email
        const existingUser = db.prepare('SELECT id FROM users WHERE email = ? OR phone = ?').get(email, phone);
        if (existingUser) {
            return res.status(400).json({ error: 'เบอร์โทรศัพท์หรืออีเมลนี้ถูกใช้งานแล้ว' });
        }

        // Find referrer if referral code provided
        let referredBy = null;
        if (referralCode) {
            const referrer = db.prepare('SELECT id FROM users WHERE referral_code = ?').get(referralCode);
            if (referrer) {
                referredBy = referrer.id;
            }
        }

        // Hash password
        const passwordHash = bcrypt.hashSync(password, 10);

        // Create user with unique referral code
        const userId = generateId('user-');
        const userReferralCode = generateReferralCode();

        db.prepare(`
            INSERT INTO users (id, username, email, phone, password_hash, coins, reward_points, role, 
                              bank, bank_account_number, bank_account_name, referral_code, referred_by, how_did_you_hear,
                              last_ip, last_device, last_login_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
        `).run(
            userId,
            username || bankAccountName || phone,
            email || `${phone}@snooker.com`,
            phone,
            passwordHash,
            1000,
            0,
            'user',
            bank,
            bankAccountNumber,
            bankAccountName,
            userReferralCode,
            referredBy,
            howDidYouHear,
            clientIp,
            deviceInfo
        );

        // Log registration
        logActivity(userId, 'REGISTER', 'New user registration', clientIp, deviceInfo);

        // Give bonus to referrer and log referral
        if (referredBy) {
            db.prepare('UPDATE users SET coins = coins + 100, reward_points = reward_points + 50, referral_earnings = referral_earnings + 100 WHERE id = ?')
                .run(referredBy);

            // Log referral earning
            const refEarnId = generateId('ref-');
            try {
                db.prepare(`
                    INSERT INTO referral_earnings (id, referrer_id, referred_id, commission_amount)
                    VALUES (?, ?, ?, ?)
                `).run(refEarnId, referredBy, userId, 100);
            } catch (e) {
                console.error('Referral log error:', e);
            }

            logActivity(referredBy, 'REFERRAL_BONUS', `New referral: ${phone}`, clientIp, deviceInfo);
        }

        const user = db.prepare('SELECT id, username, email, phone, coins, reward_points, role, referral_code, created_at FROM users WHERE id = ?').get(userId);
        const token = generateToken(userId);

        res.status(201).json({ user, token });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ error: 'Failed to register' });
    }
});

// Login
router.post('/login', (req, res) => {
    try {
        const { email, password } = req.body;
        const clientIp = getClientIp(req);
        const deviceInfo = getDeviceInfo(req);

        if (!email || !password) {
            return res.status(400).json({ error: 'Email/Phone and password are required' });
        }

        // Find user by email or phone
        const user = db.prepare('SELECT * FROM users WHERE email = ? OR phone = ?').get(email, email);
        if (!user) {
            return res.status(401).json({ error: 'ไม่พบบัญชีนี้ กรุณาตรวจสอบอีเมลหรือเบอร์โทรศัพท์' });
        }

        // Check if user is banned
        if (user.role === 'banned') {
            return res.status(403).json({ error: 'บัญชีของคุณถูกระงับการใช้งาน กรุณาติดต่อผู้ดูแลระบบ' });
        }

        // Check password
        const validPassword = bcrypt.compareSync(password, user.password_hash);
        if (!validPassword) {
            logActivity(user.id, 'LOGIN_FAILED', 'Wrong password', clientIp, deviceInfo);
            return res.status(401).json({ error: 'รหัสผ่านไม่ถูกต้อง' });
        }

        // Update last login info
        db.prepare(`
            UPDATE users SET last_ip = ?, last_device = ?, last_login_at = CURRENT_TIMESTAMP 
            WHERE id = ?
        `).run(clientIp, deviceInfo, user.id);

        // Log successful login
        logActivity(user.id, 'LOGIN', 'Successful login', clientIp, deviceInfo);

        // Generate token
        const token = generateToken(user.id);

        // Return user without password
        const { password_hash, ...userWithoutPassword } = user;

        res.json({ user: userWithoutPassword, token });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Failed to login' });
    }
});

// Get current user
router.get('/me', authenticateToken, (req, res) => {
    const { password_hash, ...userWithoutPassword } = req.user;
    res.json({ user: userWithoutPassword });
});

export default router;

