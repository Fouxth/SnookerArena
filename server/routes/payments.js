import { Router } from 'express';
import db, { generateId } from '../db/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

// Top-up coins
router.post('/topup', authenticateToken, (req, res) => {
    try {
        const { amount } = req.body;

        if (!amount || amount <= 0) {
            return res.status(400).json({ error: 'Valid amount is required' });
        }

        // Create pending transaction
        const txnId = generateId('txn-');
        db.prepare(`
            INSERT INTO transactions (id, user_id, type, amount, status, description)
            VALUES (?, ?, 'TOPUP', ?, 'PENDING', ?)
        `).run(txnId, req.user.id, amount, `Top-up ${amount} coins`);

        // Generate fake QR reference
        const paymentRef = `PAY-${Date.now()}`;

        res.json({
            transactionId: txnId,
            paymentRef,
            amount,
            qrData: `promptpay://00000000000000?amount=${amount}&ref=${paymentRef}`
        });
    } catch (error) {
        console.error('Top-up error:', error);
        res.status(500).json({ error: 'Failed to initiate top-up' });
    }
});

// Verify/Simulate payment success
router.post('/verify', authenticateToken, (req, res) => {
    try {
        const { transactionId } = req.body;

        if (!transactionId) {
            return res.status(400).json({ error: 'Transaction ID required' });
        }

        const txn = db.prepare('SELECT * FROM transactions WHERE id = ? AND user_id = ?').get(transactionId, req.user.id);

        if (!txn) {
            return res.status(404).json({ error: 'Transaction not found' });
        }

        if (txn.status !== 'PENDING') {
            return res.status(400).json({ error: 'Transaction already processed' });
        }

        // Update transaction to success
        db.prepare('UPDATE transactions SET status = ?, processed_at = CURRENT_TIMESTAMP WHERE id = ?')
            .run('SUCCESS', transactionId);

        // Add coins to user
        db.prepare('UPDATE users SET coins = coins + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
            .run(txn.amount, req.user.id);

        // Create notification
        db.prepare(`
            INSERT INTO notifications (id, user_id, type, title, message)
            VALUES (?, ?, 'TOPUP_SUCCESS', ?, ?)
        `).run(generateId('notif-'), req.user.id, 'เติมเงินสำเร็จ', `คุณเติมเงิน ${txn.amount} เหรียญสำเร็จแล้ว`);

        const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
        const { password_hash, ...userWithoutPassword } = updatedUser;

        res.json({ success: true, user: userWithoutPassword });
    } catch (error) {
        console.error('Verify payment error:', error);
        res.status(500).json({ error: 'Failed to verify payment' });
    }
});

// Get transaction history
router.get('/history', authenticateToken, (req, res) => {
    try {
        const transactions = db.prepare(`
            SELECT * FROM transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT 50
        `).all(req.user.id);

        res.json(transactions);
    } catch (error) {
        console.error('Get history error:', error);
        res.status(500).json({ error: 'Failed to get transaction history' });
    }
});

// Create withdrawal request
router.post('/withdraw', authenticateToken, (req, res) => {
    try {
        const { amount } = req.body;
        const user = req.user;

        if (!amount || amount <= 0) {
            return res.status(400).json({ error: 'กรุณาระบุจำนวนเงินที่ถูกต้อง' });
        }

        if (amount < 100) {
            return res.status(400).json({ error: 'ถอนขั้นต่ำ 100 เหรียญ' });
        }

        // Get fresh user data
        const freshUser = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);

        if (freshUser.coins < amount) {
            return res.status(400).json({ error: 'เหรียญไม่พอ' });
        }

        if (!freshUser.bank || !freshUser.bank_account_number || !freshUser.bank_account_name) {
            return res.status(400).json({ error: 'กรุณากรอกข้อมูลบัญชีธนาคารก่อน' });
        }

        // Deduct coins immediately (will refund if rejected)
        db.prepare('UPDATE users SET coins = coins - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
            .run(amount, user.id);

        // Create withdrawal request
        const withdrawalId = generateId('withdraw-');
        db.prepare(`
            INSERT INTO withdrawal_requests (id, user_id, amount, bank, bank_account_number, bank_account_name)
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(
            withdrawalId,
            user.id,
            amount,
            freshUser.bank,
            freshUser.bank_account_number,
            freshUser.bank_account_name
        );

        // Create notification
        db.prepare(`
            INSERT INTO notifications (id, user_id, type, title, message)
            VALUES (?, ?, 'WITHDRAWAL_PENDING', ?, ?)
        `).run(generateId('notif-'), user.id, 'คำขอถอนเงินถูกบันทึก', `คำขอถอนเงิน ${amount} บาท กำลังรอการอนุมัติ`);

        const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
        const { password_hash, ...userWithoutPassword } = updatedUser;

        res.json({
            success: true,
            withdrawalId,
            user: userWithoutPassword
        });
    } catch (error) {
        console.error('Withdrawal error:', error);
        res.status(500).json({ error: 'Failed to create withdrawal request' });
    }
});

// Get user's withdrawal history
router.get('/withdrawals', authenticateToken, (req, res) => {
    try {
        const withdrawals = db.prepare(`
            SELECT * FROM withdrawal_requests WHERE user_id = ? ORDER BY created_at DESC LIMIT 50
        `).all(req.user.id);

        res.json(withdrawals);
    } catch (error) {
        console.error('Get withdrawals error:', error);
        res.status(500).json({ error: 'Failed to get withdrawal history' });
    }
});

export default router;
