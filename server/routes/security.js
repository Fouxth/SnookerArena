import express from 'express';
import db, { generateId } from '../db/database.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Helper function to log user activity
export const logActivity = (userId, action, details, ipAddress, deviceInfo) => {
    const id = generateId();
    db.run(`
        INSERT INTO user_activity_logs (id, user_id, action, details, ip_address, device_info)
        VALUES (?, ?, ?, ?, ?, ?)
    `, [id, userId, action, details, ipAddress, deviceInfo]);
};

// Helper function to create suspicious alert
export const createAlert = (userId, alertType, description, severity = 'LOW') => {
    const id = generateId();
    db.run(`
        INSERT INTO suspicious_alerts (id, user_id, alert_type, description, severity)
        VALUES (?, ?, ?, ?, ?)
    `, [id, userId, alertType, description, severity]);
};

// Helper function to check for suspicious activity
export const checkSuspiciousActivity = (userId) => {
    // Check win rate
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    if (!user) return;

    const winRate = user.total_bets > 0 ? (user.won_bets / user.total_bets) * 100 : 0;

    // High win rate alert (> 80% with more than 10 bets)
    if (winRate > 80 && user.total_bets > 10) {
        const existingAlert = db.prepare(`
            SELECT * FROM suspicious_alerts 
            WHERE user_id = ? AND alert_type = 'HIGH_WIN_RATE' AND is_resolved = 0
        `).get(userId);

        if (!existingAlert) {
            createAlert(userId, 'HIGH_WIN_RATE',
                `Win rate: ${winRate.toFixed(1)}% (${user.won_bets}/${user.total_bets})`, 'HIGH');
        }
    }

    // Check for multiple accounts from same IP
    if (user.last_ip) {
        const sameIpUsers = db.prepare(`
            SELECT COUNT(*) as count FROM users 
            WHERE last_ip = ? AND id != ?
        `).get(user.last_ip, userId);

        if (sameIpUsers.count > 2) {
            const existingAlert = db.prepare(`
                SELECT * FROM suspicious_alerts 
                WHERE user_id = ? AND alert_type = 'MULTIPLE_ACCOUNTS_SAME_IP' AND is_resolved = 0
            `).get(userId);

            if (!existingAlert) {
                createAlert(userId, 'MULTIPLE_ACCOUNTS_SAME_IP',
                    `IP ${user.last_ip} has ${sameIpUsers.count + 1} accounts`, 'MEDIUM');
            }
        }
    }

    // Update suspicious score
    const alerts = db.prepare(`
        SELECT COUNT(*) as count FROM suspicious_alerts 
        WHERE user_id = ? AND is_resolved = 0
    `).get(userId);

    db.run('UPDATE users SET suspicious_score = ? WHERE id = ?', [alerts.count * 10, userId]);
};

// =====================
// ADMIN ROUTES
// =====================

// Get all activity logs
router.get('/logs', authenticateToken, requireAdmin, (req, res) => {
    const { userId, action, limit = 100, offset = 0 } = req.query;

    let query = `
        SELECT l.*, u.username, u.phone
        FROM user_activity_logs l
        JOIN users u ON l.user_id = u.id
        WHERE 1=1
    `;
    const params = [];

    if (userId) {
        query += ' AND l.user_id = ?';
        params.push(userId);
    }
    if (action) {
        query += ' AND l.action = ?';
        params.push(action);
    }

    query += ' ORDER BY l.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const logs = db.prepare(query).all(...params);
    res.json({ logs });
});

// Get suspicious alerts
router.get('/alerts', authenticateToken, requireAdmin, (req, res) => {
    const { resolved, severity } = req.query;

    let query = `
        SELECT a.*, u.username, u.phone, u.suspicious_score
        FROM suspicious_alerts a
        JOIN users u ON a.user_id = u.id
        WHERE 1=1
    `;
    const params = [];

    if (resolved !== undefined) {
        query += ' AND a.is_resolved = ?';
        params.push(resolved === 'true' ? 1 : 0);
    }
    if (severity) {
        query += ' AND a.severity = ?';
        params.push(severity);
    }

    query += ' ORDER BY a.created_at DESC';

    const alerts = db.prepare(query).all(...params);
    res.json({ alerts });
});

// Resolve alert
router.post('/alerts/:id/resolve', authenticateToken, requireAdmin, (req, res) => {
    const { id } = req.params;
    const { note } = req.body;

    db.run(`
        UPDATE suspicious_alerts 
        SET is_resolved = 1, resolved_by = ?, resolved_at = CURRENT_TIMESTAMP
        WHERE id = ?
    `, [req.user.id, id]);

    res.json({ success: true });
});

// Get user security info
router.get('/user/:userId', authenticateToken, requireAdmin, (req, res) => {
    const { userId } = req.params;

    const user = db.prepare(`
        SELECT id, username, phone, last_ip, last_device, last_login_at, 
               suspicious_score, total_bets, won_bets, lost_bets, total_staked, total_won
        FROM users WHERE id = ?
    `).get(userId);

    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }

    // Get recent activity
    const recentActivity = db.prepare(`
        SELECT * FROM user_activity_logs 
        WHERE user_id = ? 
        ORDER BY created_at DESC LIMIT 20
    `).all(userId);

    // Get alerts
    const alerts = db.prepare(`
        SELECT * FROM suspicious_alerts 
        WHERE user_id = ? 
        ORDER BY created_at DESC
    `).all(userId);

    // Get same IP users
    const sameIpUsers = user.last_ip ? db.prepare(`
        SELECT id, username, phone, created_at 
        FROM users WHERE last_ip = ? AND id != ?
    `).all(user.last_ip, userId) : [];

    res.json({
        user,
        recentActivity,
        alerts,
        sameIpUsers,
        stats: {
            winRate: user.total_bets > 0 ? ((user.won_bets / user.total_bets) * 100).toFixed(1) : 0,
            profit: user.total_won - user.total_staked
        }
    });
});

// Ban user
router.post('/user/:userId/ban', authenticateToken, requireAdmin, (req, res) => {
    const { userId } = req.params;
    const { reason } = req.body;

    db.run('UPDATE users SET role = ? WHERE id = ?', ['banned', userId]);

    logActivity(userId, 'BANNED', reason, null, null);

    res.json({ success: true });
});

// Unban user
router.post('/user/:userId/unban', authenticateToken, requireAdmin, (req, res) => {
    const { userId } = req.params;

    db.run('UPDATE users SET role = ? WHERE id = ?', ['user', userId]);

    logActivity(userId, 'UNBANNED', null, null, null);

    res.json({ success: true });
});

export default router;
