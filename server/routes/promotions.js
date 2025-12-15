import express from 'express';
import db, { generateId } from '../db/database.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// =====================
// USER ROUTES
// =====================

// Get active promotions
router.get('/', authenticateToken, (req, res) => {
    const promotions = db.prepare(`
        SELECT * FROM promotions 
        WHERE is_active = 1 
        AND (start_date IS NULL OR start_date <= CURRENT_TIMESTAMP)
        AND (end_date IS NULL OR end_date >= CURRENT_TIMESTAMP)
        AND (usage_limit = 0 OR times_used < usage_limit)
    `).all();

    // Check which ones user has already claimed
    const userPromotions = db.prepare(`
        SELECT promotion_id FROM user_promotions WHERE user_id = ?
    `).all(req.user.id);

    const claimedIds = userPromotions.map(p => p.promotion_id);

    const result = promotions.map(p => ({
        ...p,
        claimed: claimedIds.includes(p.id)
    }));

    res.json({ promotions: result });
});

// Claim promotion (welcome bonus)
router.post('/:id/claim', authenticateToken, (req, res) => {
    const { id } = req.params;

    // Check if promotion exists and is active
    const promo = db.prepare('SELECT * FROM promotions WHERE id = ?').get(id);
    if (!promo) {
        return res.status(404).json({ error: 'Promotion not found' });
    }

    if (!promo.is_active) {
        return res.status(400).json({ error: 'Promotion is not active' });
    }

    // Check if already claimed
    const existing = db.prepare(`
        SELECT * FROM user_promotions WHERE user_id = ? AND promotion_id = ?
    `).get(req.user.id, id);

    if (existing) {
        return res.status(400).json({ error: 'You have already claimed this promotion' });
    }

    // Check usage limit
    if (promo.usage_limit > 0 && promo.times_used >= promo.usage_limit) {
        return res.status(400).json({ error: 'This promotion has reached its limit' });
    }

    // Calculate bonus
    let bonusAmount = promo.bonus_amount;

    // Claim promotion
    const claimId = generateId('claim-');
    db.prepare(`
        INSERT INTO user_promotions (id, user_id, promotion_id, bonus_received)
        VALUES (?, ?, ?, ?)
    `).run(claimId, req.user.id, id, bonusAmount);

    // Update promotion usage
    db.prepare('UPDATE promotions SET times_used = times_used + 1 WHERE id = ?').run(id);

    // Add bonus to user
    db.prepare('UPDATE users SET coins = coins + ? WHERE id = ?').run(bonusAmount, req.user.id);

    // Create transaction record
    const txId = generateId('tx-');
    db.prepare(`
        INSERT INTO transactions (id, user_id, type, amount, status, description)
        VALUES (?, ?, ?, ?, ?, ?)
    `).run(txId, req.user.id, 'BONUS', bonusAmount, 'SUCCESS', `โบนัส: ${promo.name}`);

    // Get updated user
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    const { password_hash, ...userWithoutPassword } = user;

    res.json({
        success: true,
        bonus: bonusAmount,
        user: userWithoutPassword
    });
});

// Get user's referral info
router.get('/referral', authenticateToken, (req, res) => {
    const user = db.prepare(`
        SELECT referral_code, referral_earnings FROM users WHERE id = ?
    `).get(req.user.id);

    // Get referred users
    const referredUsers = db.prepare(`
        SELECT id, username, phone, created_at FROM users WHERE referred_by = ?
    `).all(req.user.id);

    // Get referral earnings
    const earnings = db.prepare(`
        SELECT * FROM referral_earnings WHERE referrer_id = ? ORDER BY created_at DESC LIMIT 50
    `).all(req.user.id);

    res.json({
        referralCode: user.referral_code,
        totalEarnings: user.referral_earnings,
        referredUsers,
        earnings
    });
});

// =====================
// ADMIN ROUTES
// =====================

// Get all promotions (admin)
router.get('/admin/all', authenticateToken, requireAdmin, (req, res) => {
    const promotions = db.prepare('SELECT * FROM promotions ORDER BY created_at DESC').all();
    res.json({ promotions });
});

// Create promotion
router.post('/admin/create', authenticateToken, requireAdmin, (req, res) => {
    const {
        name,
        description,
        type,
        bonusAmount,
        bonusPercent,
        minDeposit,
        maxBonus,
        startDate,
        endDate,
        usageLimit
    } = req.body;

    const id = generateId('promo-');

    db.prepare(`
        INSERT INTO promotions (id, name, description, type, bonus_amount, bonus_percent, 
                               min_deposit, max_bonus, start_date, end_date, usage_limit)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, name, description, type, bonusAmount || 0, bonusPercent || 0,
        minDeposit || 0, maxBonus || 0, startDate, endDate, usageLimit || 0);

    const promo = db.prepare('SELECT * FROM promotions WHERE id = ?').get(id);
    res.json({ promotion: promo });
});

// Update promotion
router.put('/admin/:id', authenticateToken, requireAdmin, (req, res) => {
    const { id } = req.params;
    const { name, description, isActive, bonusAmount, bonusPercent, endDate, usageLimit } = req.body;

    const updates = [];
    const params = [];

    if (name !== undefined) { updates.push('name = ?'); params.push(name); }
    if (description !== undefined) { updates.push('description = ?'); params.push(description); }
    if (isActive !== undefined) { updates.push('is_active = ?'); params.push(isActive ? 1 : 0); }
    if (bonusAmount !== undefined) { updates.push('bonus_amount = ?'); params.push(bonusAmount); }
    if (bonusPercent !== undefined) { updates.push('bonus_percent = ?'); params.push(bonusPercent); }
    if (endDate !== undefined) { updates.push('end_date = ?'); params.push(endDate); }
    if (usageLimit !== undefined) { updates.push('usage_limit = ?'); params.push(usageLimit); }

    if (updates.length > 0) {
        params.push(id);
        db.prepare(`UPDATE promotions SET ${updates.join(', ')} WHERE id = ?`).run(...params);
    }

    const promo = db.prepare('SELECT * FROM promotions WHERE id = ?').get(id);
    res.json({ promotion: promo });
});

// Delete promotion
router.delete('/admin/:id', authenticateToken, requireAdmin, (req, res) => {
    const { id } = req.params;
    db.prepare('DELETE FROM promotions WHERE id = ?').run(id);
    res.json({ success: true });
});

// Weekly cashback calculation (can be run via cron)
router.post('/admin/calculate-cashback', authenticateToken, requireAdmin, (req, res) => {
    const { percentage = 5 } = req.body; // Default 5% cashback

    // Get users who lost money in the last week
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

    const usersWithLoss = db.prepare(`
        SELECT 
            u.id as user_id,
            SUM(CASE WHEN b.status = 'LOST' THEN b.stake_coins ELSE 0 END) as total_lost,
            SUM(CASE WHEN b.status = 'WON' THEN b.reward_points_awarded ELSE 0 END) as total_won
        FROM users u
        JOIN bet_entries b ON u.id = b.user_id
        WHERE b.created_at >= ?
        GROUP BY u.id
        HAVING total_lost > total_won
    `).all(oneWeekAgo);

    let totalCashbackGiven = 0;
    const cashbackResults = [];

    for (const user of usersWithLoss) {
        const netLoss = user.total_lost - user.total_won;
        const cashback = Math.floor(netLoss * (percentage / 100));

        if (cashback > 0) {
            // Add cashback
            db.prepare('UPDATE users SET coins = coins + ? WHERE id = ?').run(cashback, user.user_id);

            // Create transaction
            const txId = generateId('tx-');
            db.prepare(`
                INSERT INTO transactions (id, user_id, type, amount, status, description)
                VALUES (?, ?, ?, ?, ?, ?)
            `).run(txId, user.user_id, 'CASHBACK', cashback, 'SUCCESS', `Cashback ${percentage}%`);

            totalCashbackGiven += cashback;
            cashbackResults.push({ userId: user.user_id, amount: cashback });
        }
    }

    res.json({
        success: true,
        usersProcessed: usersWithLoss.length,
        totalCashbackGiven,
        results: cashbackResults
    });
});

export default router;
