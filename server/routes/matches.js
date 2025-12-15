import { Router } from 'express';
import db, { generateId } from '../db/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

// Get all matches
router.get('/', (req, res) => {
    try {
        const matches = db.prepare(`
            SELECT m.*, 
                   COALESCE((SELECT COUNT(*) FROM bet_entries WHERE match_id = m.id), 0) as bet_count,
                   COALESCE((SELECT SUM(stake_coins) FROM bet_entries WHERE match_id = m.id), 0) as total_staked
            FROM matches m
            ORDER BY 
                CASE m.status 
                    WHEN 'LIVE' THEN 1 
                    WHEN 'UPCOMING' THEN 2 
                    ELSE 3 
                END,
                m.created_at DESC
        `).all();

        res.json(matches);
    } catch (error) {
        console.error('Get matches error:', error);
        res.status(500).json({ error: 'Failed to get matches' });
    }
});

// Get single match
router.get('/:id', (req, res) => {
    try {
        const match = db.prepare('SELECT * FROM matches WHERE id = ?').get(req.params.id);

        if (!match) {
            return res.status(404).json({ error: 'Match not found' });
        }

        res.json(match);
    } catch (error) {
        console.error('Get match error:', error);
        res.status(500).json({ error: 'Failed to get match' });
    }
});

// Get match statistics
router.get('/:id/stats', (req, res) => {
    try {
        const matchId = req.params.id;

        const totalBets = db.prepare('SELECT COUNT(*) as count FROM bet_entries WHERE match_id = ?').get(matchId);
        const totalStaked = db.prepare('SELECT COALESCE(SUM(stake_coins), 0) as total FROM bet_entries WHERE match_id = ?').get(matchId);
        const p1Bets = db.prepare('SELECT COUNT(*) as count FROM bet_entries WHERE match_id = ? AND side = ?').get(matchId, 'P1');
        const p2Bets = db.prepare('SELECT COUNT(*) as count FROM bet_entries WHERE match_id = ? AND side = ?').get(matchId, 'P2');

        const total = totalBets.count || 1;
        const p1Percentage = Math.round((p1Bets.count / total) * 100) || 0;
        const p2Percentage = Math.round((p2Bets.count / total) * 100) || 0;

        res.json({
            totalBets: totalBets.count,
            totalStaked: totalStaked.total,
            p1Percentage,
            p2Percentage
        });
    } catch (error) {
        console.error('Get match stats error:', error);
        res.status(500).json({ error: 'Failed to get match stats' });
    }
});

export default router;
