import { Router } from 'express';
import db, { generateId } from '../db/database.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';
import { calculateOdds } from './bets.js';

const router = Router();

// All admin routes require authentication and admin role
router.use(authenticateToken, requireAdmin);

// Create match
router.post('/matches', (req, res) => {
    try {
        const { tournament, player1Name, player1Avatar, player2Name, player2Avatar, priceFraction, favSide, liveUrl, totalGames, startTime } = req.body;

        if (!player1Name || !player2Name) {
            return res.status(400).json({ error: 'Player names are required' });
        }

        const matchId = generateId('match-');

        // Use custom avatars or fallback to auto-generated
        const p1Avatar = player1Avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${player1Name}`;
        const p2Avatar = player2Avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${player2Name}`;

        db.prepare(`
            INSERT INTO matches (id, tournament, player1_name, player1_avatar, player2_name, player2_avatar, 
                                 price_fraction, fav_side, live_url, total_games, start_time, score_player1)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
        `).run(
            matchId,
            tournament || 'Tournament',
            player1Name,
            p1Avatar,
            player2Name,
            p2Avatar,
            priceFraction || '5/4',
            favSide || 'P1',
            liveUrl || '',
            totalGames || 9,
            startTime || null
        );

        const match = db.prepare('SELECT * FROM matches WHERE id = ?').get(matchId);

        // Emit to all clients
        const io = req.app.get('io');
        io.emit('match-created', match);

        res.status(201).json(match);
    } catch (error) {
        console.error('Create match error:', error);
        res.status(500).json({ error: 'Failed to create match' });
    }
});

// Update match
router.put('/matches/:id', (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;

        const match = db.prepare('SELECT * FROM matches WHERE id = ?').get(id);
        if (!match) {
            return res.status(404).json({ error: 'Match not found' });
        }

        // Build update query dynamically
        const fields = [];
        const values = [];

        if (updates.scorePlayer1 !== undefined) { fields.push('score_player1 = ?'); values.push(updates.scorePlayer1); }
        if (updates.scorePlayer2 !== undefined) { fields.push('score_player2 = ?'); values.push(updates.scorePlayer2); }
        if (updates.status !== undefined) { fields.push('status = ?'); values.push(updates.status); }
        if (updates.priceFraction !== undefined) { fields.push('price_fraction = ?'); values.push(updates.priceFraction); }
        if (updates.favSide !== undefined) { fields.push('fav_side = ?'); values.push(updates.favSide); }
        if (updates.liveUrl !== undefined) { fields.push('live_url = ?'); values.push(updates.liveUrl); }
        if (updates.totalGames !== undefined) { fields.push('total_games = ?'); values.push(updates.totalGames); }
        if (updates.bettingLocked !== undefined) { fields.push('betting_locked = ?'); values.push(updates.bettingLocked ? 1 : 0); }

        if (fields.length > 0) {
            fields.push('updated_at = CURRENT_TIMESTAMP');
            values.push(id);
            db.prepare(`UPDATE matches SET ${fields.join(', ')} WHERE id = ?`).run(...values);
        }

        const updatedMatch = db.prepare('SELECT * FROM matches WHERE id = ?').get(id);

        // Emit update to clients in match room
        const io = req.app.get('io');
        io.to(`match-${id}`).emit('match-updated', updatedMatch);
        io.emit('matches-list-updated', updatedMatch);

        res.json(updatedMatch);
    } catch (error) {
        console.error('Update match error:', error);
        res.status(500).json({ error: 'Failed to update match' });
    }
});

// Announce winner
router.post('/matches/:id/winner', (req, res) => {
    try {
        const { id } = req.params;
        const { winnerSide } = req.body;

        if (!winnerSide || !['P1', 'P2'].includes(winnerSide)) {
            return res.status(400).json({ error: 'Valid winnerSide (P1 or P2) is required' });
        }

        const match = db.prepare('SELECT * FROM matches WHERE id = ?').get(id);
        if (!match) {
            return res.status(404).json({ error: 'Match not found' });
        }

        // Update match status
        db.prepare(`
            UPDATE matches SET status = 'ENDED', winner_side = ?, betting_locked = 1, updated_at = CURRENT_TIMESTAMP 
            WHERE id = ?
        `).run(winnerSide, id);

        // Settle all bets
        const pendingBets = db.prepare('SELECT * FROM bet_entries WHERE match_id = ? AND status = ?').all(id, 'PENDING');

        let totalCoinsAwarded = 0;

        for (const bet of pendingBets) {
            const isWinner = bet.side === winnerSide;

            if (isWinner) {
                const { profit } = calculateOdds(bet.stake_coins, bet.price_fraction_snapshot, bet.side, bet.fav_side_at_bet);
                const totalReturn = bet.stake_coins + profit;

                // Calculate Reward Points: 1 RP per 100 coins staked
                const rewardPoints = Math.floor(bet.stake_coins / 100);

                // Update bet with reward points
                db.prepare('UPDATE bet_entries SET status = ?, reward_points_awarded = ?, settled_at = CURRENT_TIMESTAMP WHERE id = ?')
                    .run('WON', rewardPoints, bet.id);

                // Add coins and reward points to user
                db.prepare('UPDATE users SET coins = coins + ?, reward_points = reward_points + ?, won_bets = won_bets + 1, total_won = total_won + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
                    .run(totalReturn, rewardPoints, totalReturn, bet.user_id);

                // Create notification with RP info
                const rpText = rewardPoints > 0 ? ` และได้ ${rewardPoints} RP` : '';
                db.prepare(`
                    INSERT INTO notifications (id, user_id, type, title, message)
                    VALUES (?, ?, 'BET_WON', ?, ?)
                `).run(generateId('notif-'), bet.user_id, 'คุณชนะการแทง!', `คุณชนะ ${totalReturn} เหรียญ${rpText}`);

                totalCoinsAwarded += totalReturn;
            } else {
                // Update bet as lost
                db.prepare('UPDATE bet_entries SET status = ?, settled_at = CURRENT_TIMESTAMP WHERE id = ?')
                    .run('LOST', bet.id);

                // Update user stats
                db.prepare('UPDATE users SET lost_bets = lost_bets + 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
                    .run(bet.user_id);

                // Create notification
                db.prepare(`
                    INSERT INTO notifications (id, user_id, type, title, message)
                    VALUES (?, ?, 'BET_LOST', ?, ?)
                `).run(generateId('notif-'), bet.user_id, 'คุณแพ้การแทง', `คุณเสีย ${bet.stake_coins} เหรียญ`);
            }
        }

        const updatedMatch = db.prepare('SELECT * FROM matches WHERE id = ?').get(id);

        // Emit to all clients
        const io = req.app.get('io');
        io.to(`match-${id}`).emit('match-ended', updatedMatch);
        io.emit('matches-list-updated', updatedMatch);

        res.json({
            match: updatedMatch,
            settledBets: pendingBets.length,
            totalCoinsAwarded
        });
    } catch (error) {
        console.error('Announce winner error:', error);
        res.status(500).json({ error: 'Failed to announce winner' });
    }
});

// Delete match
router.delete('/matches/:id', (req, res) => {
    try {
        const { id } = req.params;

        // Check if match has bets
        const bets = db.prepare('SELECT COUNT(*) as count FROM bet_entries WHERE match_id = ?').get(id);
        if (bets.count > 0) {
            return res.status(400).json({ error: 'Cannot delete match with existing bets' });
        }

        db.prepare('DELETE FROM matches WHERE id = ?').run(id);

        const io = req.app.get('io');
        io.emit('match-deleted', id);

        res.json({ success: true });
    } catch (error) {
        console.error('Delete match error:', error);
        res.status(500).json({ error: 'Failed to delete match' });
    }
});

// ========== DASHBOARD STATS ==========
router.get('/stats', (req, res) => {
    try {
        const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users WHERE role = ?').get('user').count;
        const totalMatches = db.prepare('SELECT COUNT(*) as count FROM matches').get().count;
        const liveMatches = db.prepare('SELECT COUNT(*) as count FROM matches WHERE status = ?').get('LIVE').count;
        const totalBets = db.prepare('SELECT COUNT(*) as count FROM bet_entries').get().count;
        const pendingBets = db.prepare('SELECT COUNT(*) as count FROM bet_entries WHERE status = ?').get('PENDING').count;

        const totalStaked = db.prepare('SELECT COALESCE(SUM(stake_coins), 0) as total FROM bet_entries').get().total;
        const totalWon = db.prepare('SELECT COALESCE(SUM(stake_coins), 0) as total FROM bet_entries WHERE status = ?').get('WON').total;

        const pendingDeposits = db.prepare('SELECT COUNT(*) as count FROM transactions WHERE type = ? AND status = ?').get('TOPUP', 'PENDING').count;
        const pendingWithdrawals = db.prepare('SELECT COUNT(*) as count FROM withdrawal_requests WHERE status = ?').get('PENDING').count;

        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayBets = db.prepare('SELECT COUNT(*) as count FROM bet_entries WHERE created_at >= ?').get(todayStart.toISOString()).count;
        const todayDeposits = db.prepare('SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type = ? AND status = ? AND created_at >= ?').get('TOPUP', 'SUCCESS', todayStart.toISOString()).total;

        res.json({
            users: { total: totalUsers },
            matches: { total: totalMatches, live: liveMatches },
            bets: { total: totalBets, pending: pendingBets, today: todayBets, totalStaked, totalWon },
            deposits: { pending: pendingDeposits, todayTotal: todayDeposits },
            withdrawals: { pending: pendingWithdrawals }
        });
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({ error: 'Failed to get stats' });
    }
});

// ========== USER MANAGEMENT ==========
router.get('/users', (req, res) => {
    try {
        const { search, limit = 50, offset = 0 } = req.query;

        let query = `
            SELECT id, username, email, phone, coins, reward_points, role, bank, bank_account_number, bank_account_name,
                   total_bets, won_bets, lost_bets, total_staked, total_won, created_at, updated_at
            FROM users
        `;
        const params = [];

        if (search) {
            query += ` WHERE username LIKE ? OR phone LIKE ? OR email LIKE ?`;
            const searchPattern = `%${search}%`;
            params.push(searchPattern, searchPattern, searchPattern);
        }

        query += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
        params.push(parseInt(limit), parseInt(offset));

        const users = db.prepare(query).all(...params);
        const total = db.prepare('SELECT COUNT(*) as count FROM users').get().count;

        res.json({ users, total });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ error: 'Failed to get users' });
    }
});

router.get('/users/:id', (req, res) => {
    try {
        const { id } = req.params;
        const user = db.prepare(`
            SELECT id, username, email, phone, coins, reward_points, role, bank, bank_account_number, bank_account_name,
                   total_bets, won_bets, lost_bets, total_staked, total_won, referral_code, referred_by, how_did_you_hear, created_at, updated_at
            FROM users WHERE id = ?
        `).get(id);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Get recent bets
        const recentBets = db.prepare(`
            SELECT b.*, m.player1_name, m.player2_name, m.tournament
            FROM bet_entries b
            JOIN matches m ON b.match_id = m.id
            WHERE b.user_id = ?
            ORDER BY b.created_at DESC
            LIMIT 10
        `).all(id);

        // Get recent transactions
        const recentTransactions = db.prepare(`
            SELECT * FROM transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT 10
        `).all(id);

        res.json({ user, recentBets, recentTransactions });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ error: 'Failed to get user' });
    }
});

router.post('/users/:id/coins', (req, res) => {
    try {
        const { id } = req.params;
        const { amount, reason } = req.body;

        if (amount === undefined || amount === 0) {
            return res.status(400).json({ error: 'Amount is required' });
        }

        const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const newBalance = user.coins + amount;
        if (newBalance < 0) {
            return res.status(400).json({ error: 'Insufficient coins' });
        }

        db.prepare('UPDATE users SET coins = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(newBalance, id);

        // Create transaction record
        const txnType = amount > 0 ? 'TOPUP' : 'WITHDRAW';
        db.prepare(`
            INSERT INTO transactions (id, user_id, type, amount, status, description, processed_at)
            VALUES (?, ?, ?, ?, 'SUCCESS', ?, CURRENT_TIMESTAMP)
        `).run(generateId('txn-'), id, txnType, Math.abs(amount), `Admin adjustment: ${reason || 'No reason provided'}`);

        // Send notification
        db.prepare(`
            INSERT INTO notifications (id, user_id, type, title, message)
            VALUES (?, ?, 'ADMIN_ADJUSTMENT', ?, ?)
        `).run(generateId('notif-'), id, amount > 0 ? 'ได้รับเหรียญ' : 'เหรียญถูกหัก',
            `${amount > 0 ? '+' : ''}${amount} เหรียญ${reason ? ` (${reason})` : ''}`);

        res.json({ success: true, newBalance });
    } catch (error) {
        console.error('Adjust coins error:', error);
        res.status(500).json({ error: 'Failed to adjust coins' });
    }
});

router.post('/users/:id/ban', (req, res) => {
    try {
        const { id } = req.params;
        const { banned, reason } = req.body;

        const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        if (user.role === 'admin') {
            return res.status(400).json({ error: 'Cannot ban admin users' });
        }

        const newRole = banned ? 'banned' : 'user';
        db.prepare('UPDATE users SET role = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(newRole, id);

        // Send notification
        db.prepare(`
            INSERT INTO notifications (id, user_id, type, title, message)
            VALUES (?, ?, 'ACCOUNT_STATUS', ?, ?)
        `).run(generateId('notif-'), id, banned ? 'บัญชีถูกระงับ' : 'บัญชีถูกปลดระงับ',
            banned ? `บัญชีของคุณถูกระงับ${reason ? `: ${reason}` : ''}` : 'บัญชีของคุณถูกปลดระงับแล้ว');

        res.json({ success: true, role: newRole });
    } catch (error) {
        console.error('Ban user error:', error);
        res.status(500).json({ error: 'Failed to update user status' });
    }
});

// ========== DEPOSIT MANAGEMENT ==========
router.get('/deposits', (req, res) => {
    try {
        const { status, limit = 50, offset = 0 } = req.query;

        let query = `
            SELECT t.*, u.username, u.phone, u.bank, u.bank_account_number, u.bank_account_name
            FROM transactions t
            JOIN users u ON t.user_id = u.id
            WHERE t.type = 'TOPUP'
        `;
        const params = [];

        if (status) {
            query += ` AND t.status = ?`;
            params.push(status);
        }

        query += ` ORDER BY t.created_at DESC LIMIT ? OFFSET ?`;
        params.push(parseInt(limit), parseInt(offset));

        const deposits = db.prepare(query).all(...params);
        const total = db.prepare(`SELECT COUNT(*) as count FROM transactions WHERE type = 'TOPUP'${status ? ' AND status = ?' : ''}`).get(...(status ? [status] : [])).count;

        res.json({ deposits, total });
    } catch (error) {
        console.error('Get deposits error:', error);
        res.status(500).json({ error: 'Failed to get deposits' });
    }
});

router.post('/deposits/:id/approve', (req, res) => {
    try {
        const { id } = req.params;

        const txn = db.prepare('SELECT * FROM transactions WHERE id = ? AND type = ?').get(id, 'TOPUP');
        if (!txn) {
            return res.status(404).json({ error: 'Deposit not found' });
        }

        if (txn.status !== 'PENDING') {
            return res.status(400).json({ error: 'Deposit already processed' });
        }

        // Approve deposit
        db.prepare('UPDATE transactions SET status = ?, processed_at = CURRENT_TIMESTAMP WHERE id = ?').run('SUCCESS', id);

        // Add coins to user
        db.prepare('UPDATE users SET coins = coins + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(txn.amount, txn.user_id);

        // Send notification
        db.prepare(`
            INSERT INTO notifications (id, user_id, type, title, message)
            VALUES (?, ?, 'TOPUP_SUCCESS', ?, ?)
        `).run(generateId('notif-'), txn.user_id, 'เติมเงินสำเร็จ', `เติมเงิน ${txn.amount} เหรียญสำเร็จแล้ว (อนุมัติโดย Admin)`);

        res.json({ success: true });
    } catch (error) {
        console.error('Approve deposit error:', error);
        res.status(500).json({ error: 'Failed to approve deposit' });
    }
});

// ========== WITHDRAWAL MANAGEMENT ==========
router.get('/withdrawals', (req, res) => {
    try {
        const { status, limit = 50, offset = 0 } = req.query;

        let query = `
            SELECT w.*, u.username, u.phone, u.coins as current_coins
            FROM withdrawal_requests w
            JOIN users u ON w.user_id = u.id
        `;
        const params = [];

        if (status) {
            query += ` WHERE w.status = ?`;
            params.push(status);
        }

        query += ` ORDER BY w.created_at DESC LIMIT ? OFFSET ?`;
        params.push(parseInt(limit), parseInt(offset));

        const withdrawals = db.prepare(query).all(...params);
        const total = db.prepare(`SELECT COUNT(*) as count FROM withdrawal_requests${status ? ' WHERE status = ?' : ''}`).get(...(status ? [status] : [])).count;

        res.json({ withdrawals, total });
    } catch (error) {
        console.error('Get withdrawals error:', error);
        res.status(500).json({ error: 'Failed to get withdrawals' });
    }
});

router.post('/withdrawals/:id/approve', (req, res) => {
    try {
        const { id } = req.params;
        const { note } = req.body;

        const withdrawal = db.prepare('SELECT * FROM withdrawal_requests WHERE id = ?').get(id);
        if (!withdrawal) {
            return res.status(404).json({ error: 'Withdrawal request not found' });
        }

        if (withdrawal.status !== 'PENDING') {
            return res.status(400).json({ error: 'Withdrawal already processed' });
        }

        // User coins already deducted when request was created
        // Just update status
        db.prepare(`
            UPDATE withdrawal_requests 
            SET status = 'APPROVED', admin_note = ?, processed_by = ?, processed_at = CURRENT_TIMESTAMP 
            WHERE id = ?
        `).run(note || null, req.user.id, id);

        // Create transaction record
        db.prepare(`
            INSERT INTO transactions (id, user_id, type, amount, status, description, processed_at)
            VALUES (?, ?, 'WITHDRAW', ?, 'SUCCESS', ?, CURRENT_TIMESTAMP)
        `).run(generateId('txn-'), withdrawal.user_id, withdrawal.amount, `Withdrawal approved`);

        // Send notification
        db.prepare(`
            INSERT INTO notifications (id, user_id, type, title, message)
            VALUES (?, ?, 'WITHDRAWAL_APPROVED', ?, ?)
        `).run(generateId('notif-'), withdrawal.user_id, 'ถอนเงินสำเร็จ',
            `คำขอถอนเงิน ${withdrawal.amount} บาท ได้รับการอนุมัติแล้ว กรุณารอรับเงินในบัญชี`);

        res.json({ success: true });
    } catch (error) {
        console.error('Approve withdrawal error:', error);
        res.status(500).json({ error: 'Failed to approve withdrawal' });
    }
});

router.post('/withdrawals/:id/reject', (req, res) => {
    try {
        const { id } = req.params;
        const { note } = req.body;

        const withdrawal = db.prepare('SELECT * FROM withdrawal_requests WHERE id = ?').get(id);
        if (!withdrawal) {
            return res.status(404).json({ error: 'Withdrawal request not found' });
        }

        if (withdrawal.status !== 'PENDING') {
            return res.status(400).json({ error: 'Withdrawal already processed' });
        }

        // Refund coins to user
        db.prepare('UPDATE users SET coins = coins + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
            .run(withdrawal.amount, withdrawal.user_id);

        // Update status
        db.prepare(`
            UPDATE withdrawal_requests 
            SET status = 'REJECTED', admin_note = ?, processed_by = ?, processed_at = CURRENT_TIMESTAMP 
            WHERE id = ?
        `).run(note || null, req.user.id, id);

        // Send notification
        db.prepare(`
            INSERT INTO notifications (id, user_id, type, title, message)
            VALUES (?, ?, 'WITHDRAWAL_REJECTED', ?, ?)
        `).run(generateId('notif-'), withdrawal.user_id, 'คำขอถอนเงินถูกปฏิเสธ',
            `คำขอถอนเงิน ${withdrawal.amount} บาท ถูกปฏิเสธ${note ? `: ${note}` : ''} เหรียญถูกคืนให้แล้ว`);

        res.json({ success: true });
    } catch (error) {
        console.error('Reject withdrawal error:', error);
        res.status(500).json({ error: 'Failed to reject withdrawal' });
    }
});

// ========== BET HISTORY ==========
router.get('/bets', (req, res) => {
    try {
        const { matchId, userId, status, limit = 50, offset = 0 } = req.query;

        let query = `
            SELECT b.*, u.username, u.phone, m.player1_name, m.player2_name, m.tournament
            FROM bet_entries b
            JOIN users u ON b.user_id = u.id
            JOIN matches m ON b.match_id = m.id
            WHERE 1=1
        `;
        const params = [];

        if (matchId) {
            query += ` AND b.match_id = ?`;
            params.push(matchId);
        }
        if (userId) {
            query += ` AND b.user_id = ?`;
            params.push(userId);
        }
        if (status) {
            query += ` AND b.status = ?`;
            params.push(status);
        }

        query += ` ORDER BY b.created_at DESC LIMIT ? OFFSET ?`;
        params.push(parseInt(limit), parseInt(offset));

        const bets = db.prepare(query).all(...params);
        const total = db.prepare('SELECT COUNT(*) as count FROM bet_entries').get().count;

        res.json({ bets, total });
    } catch (error) {
        console.error('Get bets error:', error);
        res.status(500).json({ error: 'Failed to get bets' });
    }
});

// ========== ANALYTICS ==========
router.get('/analytics', (req, res) => {
    try {
        const { startDate, endDate, period = 'daily' } = req.query;

        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const weekStart = new Date(todayStart);
        weekStart.setDate(weekStart.getDate() - 7);
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const yearStart = new Date(now.getFullYear(), 0, 1);
        const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

        // Helper function to get period stats
        const getStats = (start, end) => {
            const deposits = db.prepare(`
                SELECT COALESCE(SUM(amount), 0) as total, COUNT(*) as count 
                FROM transactions WHERE type = 'TOPUP' AND status = 'SUCCESS' 
                AND created_at >= ? AND created_at < ?
            `).get(start.toISOString(), end ? end.toISOString() : now.toISOString());

            const withdrawals = db.prepare(`
                SELECT COALESCE(SUM(amount), 0) as total, COUNT(*) as count 
                FROM withdrawal_requests WHERE status = 'APPROVED' 
                AND created_at >= ? AND created_at < ?
            `).get(start.toISOString(), end ? end.toISOString() : now.toISOString());

            const bets = db.prepare(`
                SELECT COALESCE(SUM(stake_coins), 0) as staked, COUNT(*) as count
                FROM bet_entries WHERE created_at >= ? AND created_at < ?
            `).get(start.toISOString(), end ? end.toISOString() : now.toISOString());

            const payouts = db.prepare(`
                SELECT COALESCE(SUM(stake_coins * 
                    CASE WHEN fav_side_at_bet = side THEN 1 ELSE 
                        CAST(SUBSTR(price_fraction_snapshot, 1, INSTR(price_fraction_snapshot, '/') - 1) AS REAL) / 
                        CAST(SUBSTR(price_fraction_snapshot, INSTR(price_fraction_snapshot, '/') + 1) AS REAL)
                    END
                ), 0) as total
                FROM bet_entries WHERE status = 'WON' AND created_at >= ? AND created_at < ?
            `).get(start.toISOString(), end ? end.toISOString() : now.toISOString());

            const newUsers = db.prepare(`
                SELECT COUNT(*) as count FROM users 
                WHERE created_at >= ? AND created_at < ?
            `).get(start.toISOString(), end ? end.toISOString() : now.toISOString());

            return {
                deposits: deposits.total,
                depositsCount: deposits.count,
                withdrawals: withdrawals.total,
                withdrawalsCount: withdrawals.count,
                betsStaked: bets.staked,
                betsCount: bets.count,
                payouts: payouts.total,
                profit: deposits.total - withdrawals.total,
                newUsers: newUsers.count
            };
        };

        // Today stats
        const today = getStats(todayStart, now);

        // This week stats
        const thisWeek = getStats(weekStart, now);

        // This month stats
        const thisMonth = getStats(monthStart, now);

        // Last month stats
        const lastMonth = getStats(lastMonthStart, lastMonthEnd);

        // This year stats
        const thisYear = getStats(yearStart, now);

        // Calculate change percentages
        const monthChange = lastMonth.deposits > 0
            ? ((thisMonth.deposits - lastMonth.deposits) / lastMonth.deposits * 100).toFixed(1)
            : 0;

        // Daily chart data (last 30 days)
        const dailyData = [];
        for (let i = 29; i >= 0; i--) {
            const dayStart = new Date(todayStart);
            dayStart.setDate(dayStart.getDate() - i);
            const dayEnd = new Date(dayStart);
            dayEnd.setDate(dayEnd.getDate() + 1);

            const dayStats = db.prepare(`
                SELECT 
                    COALESCE((SELECT SUM(amount) FROM transactions WHERE type = 'TOPUP' AND status = 'SUCCESS' AND created_at >= ? AND created_at < ?), 0) as deposits,
                    COALESCE((SELECT SUM(amount) FROM withdrawal_requests WHERE status = 'APPROVED' AND created_at >= ? AND created_at < ?), 0) as withdrawals,
                    COALESCE((SELECT SUM(stake_coins) FROM bet_entries WHERE created_at >= ? AND created_at < ?), 0) as bets
            `).get(dayStart.toISOString(), dayEnd.toISOString(), dayStart.toISOString(), dayEnd.toISOString(), dayStart.toISOString(), dayEnd.toISOString());

            dailyData.push({
                date: dayStart.toISOString().split('T')[0],
                deposits: dayStats.deposits,
                withdrawals: dayStats.withdrawals,
                bets: dayStats.bets,
                profit: dayStats.deposits - dayStats.withdrawals
            });
        }

        // Monthly chart data (last 12 months)
        const monthlyData = [];
        for (let i = 11; i >= 0; i--) {
            const monthStartDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const monthEndDate = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);

            const monthStats = db.prepare(`
                SELECT 
                    COALESCE((SELECT SUM(amount) FROM transactions WHERE type = 'TOPUP' AND status = 'SUCCESS' AND created_at >= ? AND created_at < ?), 0) as deposits,
                    COALESCE((SELECT SUM(amount) FROM withdrawal_requests WHERE status = 'APPROVED' AND created_at >= ? AND created_at < ?), 0) as withdrawals
            `).get(monthStartDate.toISOString(), monthEndDate.toISOString(), monthStartDate.toISOString(), monthEndDate.toISOString());

            monthlyData.push({
                month: monthStartDate.toLocaleDateString('th-TH', { month: 'short', year: '2-digit' }),
                deposits: monthStats.deposits,
                withdrawals: monthStats.withdrawals,
                profit: monthStats.deposits - monthStats.withdrawals
            });
        }

        // Top users by betting volume
        const topUsers = db.prepare(`
            SELECT u.id, u.username, u.phone, u.coins,
                   COALESCE(SUM(b.stake_coins), 0) as totalBets,
                   COUNT(b.id) as betCount,
                   SUM(CASE WHEN b.status = 'WON' THEN 1 ELSE 0 END) as wins
            FROM users u
            LEFT JOIN bet_entries b ON u.id = b.user_id
            WHERE u.role = 'user'
            GROUP BY u.id
            ORDER BY totalBets DESC
            LIMIT 10
        `).all();

        // Active users (bets in last 24 hours)
        const activeUsers = db.prepare(`
            SELECT COUNT(DISTINCT user_id) as count 
            FROM bet_entries 
            WHERE created_at >= ?
        `).get(new Date(now - 24 * 60 * 60 * 1000).toISOString()).count;

        res.json({
            today,
            thisWeek,
            thisMonth,
            lastMonth,
            thisYear,
            monthChange: parseFloat(monthChange),
            dailyData,
            monthlyData,
            topUsers,
            activeUsers
        });
    } catch (error) {
        console.error('Get analytics error:', error);
        res.status(500).json({ error: 'Failed to get analytics' });
    }
});

// ========== EXPORT REPORT ==========
router.get('/export', (req, res) => {
    try {
        const { type = 'transactions', startDate, endDate } = req.query;

        const start = startDate ? new Date(startDate) : new Date(new Date().setMonth(new Date().getMonth() - 1));
        const end = endDate ? new Date(endDate) : new Date();

        let data = [];

        if (type === 'transactions') {
            data = db.prepare(`
                SELECT t.id, t.type, t.amount, t.status, t.description, t.created_at,
                       u.username, u.phone
                FROM transactions t
                JOIN users u ON t.user_id = u.id
                WHERE t.created_at >= ? AND t.created_at <= ?
                ORDER BY t.created_at DESC
            `).all(start.toISOString(), end.toISOString());
        } else if (type === 'bets') {
            data = db.prepare(`
                SELECT b.id, b.stake_coins, b.side, b.status, b.created_at,
                       u.username, u.phone,
                       m.player1_name, m.player2_name, m.tournament
                FROM bet_entries b
                JOIN users u ON b.user_id = u.id
                JOIN matches m ON b.match_id = m.id
                WHERE b.created_at >= ? AND b.created_at <= ?
                ORDER BY b.created_at DESC
            `).all(start.toISOString(), end.toISOString());
        } else if (type === 'withdrawals') {
            data = db.prepare(`
                SELECT w.id, w.amount, w.bank, w.bank_account_number, w.bank_account_name,
                       w.status, w.admin_note, w.created_at, w.processed_at,
                       u.username, u.phone
                FROM withdrawal_requests w
                JOIN users u ON w.user_id = u.id
                WHERE w.created_at >= ? AND w.created_at <= ?
                ORDER BY w.created_at DESC
            `).all(start.toISOString(), end.toISOString());
        }

        res.json({ data, type, startDate: start.toISOString(), endDate: end.toISOString() });
    } catch (error) {
        console.error('Export error:', error);
        res.status(500).json({ error: 'Failed to export data' });
    }
});

export default router;

