import { Router } from 'express';
import db from '../db/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

// Get user profile
router.get('/profile', authenticateToken, (req, res) => {
    try {
        const user = db.prepare(`
            SELECT id, username, email, coins, reward_points, role, avatar_url,
                   total_bets, won_bets, lost_bets, total_staked, total_won, created_at
            FROM users WHERE id = ?
        `).get(req.user.id);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Calculate win rate
        const winRate = user.total_bets > 0 ? ((user.won_bets / user.total_bets) * 100).toFixed(1) : 0;
        const netProfit = user.total_won - user.total_staked;

        res.json({ ...user, winRate, netProfit });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ error: 'Failed to get profile' });
    }
});

// Update user profile
router.put('/profile', authenticateToken, (req, res) => {
    try {
        const { username, avatar_url } = req.body;

        db.prepare('UPDATE users SET username = ?, avatar_url = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
            .run(username || req.user.username, avatar_url || req.user.avatar_url, req.user.id);

        const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
        const { password_hash, ...userWithoutPassword } = user;

        res.json(userWithoutPassword);
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ error: 'Failed to update profile' });
    }
});

// Get leaderboard
router.get('/leaderboard', (req, res) => {
    try {
        const topWinners = db.prepare(`
            SELECT id, username, avatar_url, won_bets, total_bets 
            FROM users WHERE total_bets >= 1 
            ORDER BY won_bets DESC LIMIT 10
        `).all();

        const topEarners = db.prepare(`
            SELECT id, username, avatar_url, total_won, total_staked
            FROM users WHERE total_won > 0
            ORDER BY total_won DESC LIMIT 10
        `).all();

        const bestWinRate = db.prepare(`
            SELECT id, username, avatar_url, won_bets, total_bets,
                   CAST(won_bets AS FLOAT) / total_bets * 100 as win_rate
            FROM users WHERE total_bets >= 10
            ORDER BY win_rate DESC LIMIT 10
        `).all();

        const mostActive = db.prepare(`
            SELECT id, username, avatar_url, total_bets
            FROM users WHERE total_bets > 0
            ORDER BY total_bets DESC LIMIT 10
        `).all();

        res.json({ topWinners, topEarners, bestWinRate, mostActive });
    } catch (error) {
        console.error('Get leaderboard error:', error);
        res.status(500).json({ error: 'Failed to get leaderboard' });
    }
});

// Get user notifications
router.get('/notifications', authenticateToken, (req, res) => {
    try {
        const notifications = db.prepare(`
            SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC
        `).all(req.user.id);

        res.json(notifications);
    } catch (error) {
        console.error('Get notifications error:', error);
        res.status(500).json({ error: 'Failed to get notifications' });
    }
});

// Mark notification as read
router.put('/notifications/:id/read', authenticateToken, (req, res) => {
    try {
        db.prepare('UPDATE notifications SET read = 1 WHERE id = ? AND user_id = ?')
            .run(req.params.id, req.user.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Failed to mark notification as read' });
    }
});

// Mark all notifications as read
router.put('/notifications/read-all', authenticateToken, (req, res) => {
    try {
        db.prepare('UPDATE notifications SET read = 1 WHERE user_id = ?').run(req.user.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Failed to mark all notifications as read' });
    }
});

export default router;
