import { Router } from 'express';
import db, { generateId } from '../db/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

// Calculate odds
const calculateOdds = (stake, priceFraction, betSide, favSide) => {
    const [numerator, denominator] = priceFraction.split('/').map(Number);
    const isFavorite = betSide === favSide;

    let profit;
    if (isFavorite) {
        profit = stake * (denominator / numerator);
    } else {
        profit = stake * (numerator / denominator);
    }

    return {
        profit: Math.floor(profit),
        potentialReturn: stake + Math.floor(profit),
        isFavorite
    };
};

// Get user's bet entries
router.get('/', authenticateToken, (req, res) => {
    try {
        const bets = db.prepare(`
            SELECT be.*, m.player1_name, m.player2_name, m.tournament
            FROM bet_entries be
            JOIN matches m ON be.match_id = m.id
            WHERE be.user_id = ?
            ORDER BY be.created_at DESC
        `).all(req.user.id);

        res.json(bets);
    } catch (error) {
        console.error('Get bets error:', error);
        res.status(500).json({ error: 'Failed to get bets' });
    }
});

// Get bets for a specific match
router.get('/match/:matchId', authenticateToken, (req, res) => {
    try {
        const bets = db.prepare(`
            SELECT * FROM bet_entries 
            WHERE match_id = ? AND user_id = ?
            ORDER BY created_at DESC
        `).all(req.params.matchId, req.user.id);

        res.json(bets);
    } catch (error) {
        console.error('Get match bets error:', error);
        res.status(500).json({ error: 'Failed to get match bets' });
    }
});

// Place a bet
router.post('/', authenticateToken, (req, res) => {
    try {
        const { matchId, side, stakeCoins } = req.body;

        if (!matchId || !side || !stakeCoins) {
            return res.status(400).json({ error: 'matchId, side, and stakeCoins are required' });
        }

        // Get match
        const match = db.prepare('SELECT * FROM matches WHERE id = ?').get(matchId);
        if (!match) {
            return res.status(404).json({ error: 'Match not found' });
        }

        if (match.status === 'ENDED') {
            return res.status(400).json({ error: 'Match has ended' });
        }

        if (match.betting_locked) {
            return res.status(400).json({ error: 'Betting is locked for this match' });
        }

        // Check user balance
        const user = db.prepare('SELECT coins FROM users WHERE id = ?').get(req.user.id);
        if (user.coins < stakeCoins) {
            return res.status(400).json({ error: 'Insufficient coins' });
        }

        // Create bet entry
        const betId = generateId('bet-');
        db.prepare(`
            INSERT INTO bet_entries (id, user_id, match_id, side, stake_coins, price_fraction_snapshot, fav_side_at_bet, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDING')
        `).run(betId, req.user.id, matchId, side, stakeCoins, match.price_fraction, match.fav_side);

        // Deduct coins
        db.prepare('UPDATE users SET coins = coins - ?, total_bets = total_bets + 1, total_staked = total_staked + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
            .run(stakeCoins, stakeCoins, req.user.id);

        // Create transaction
        db.prepare(`
            INSERT INTO transactions (id, user_id, type, amount, status, description)
            VALUES (?, ?, 'BET', ?, 'SUCCESS', ?)
        `).run(generateId('txn-'), req.user.id, -stakeCoins, `Bet on ${side === 'P1' ? match.player1_name : match.player2_name}`);

        const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
        const betEntry = db.prepare('SELECT * FROM bet_entries WHERE id = ?').get(betId);

        const { password_hash, ...userWithoutPassword } = updatedUser;

        res.status(201).json({ user: userWithoutPassword, betEntry });
    } catch (error) {
        console.error('Place bet error:', error);
        res.status(500).json({ error: 'Failed to place bet' });
    }
});

export default router;
export { calculateOdds };
