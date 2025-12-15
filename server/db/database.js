import Database from 'better-sqlite3';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Initialize database
const db = new Database(join(__dirname, 'snooker.db'));
db.pragma('journal_mode = WAL');

// Run schema
const schema = readFileSync(join(__dirname, 'schema.sql'), 'utf-8');
db.exec(schema);

// Helper function to generate unique IDs
export const generateId = (prefix = '') => {
    return `${prefix}${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Seed initial data if empty
const seedDatabase = () => {
    const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get();

    if (userCount.count === 0) {
        console.log('Seeding database with initial data...');

        // Create admin user (phone: 0999999999, password: admin123)
        const adminPassword = bcrypt.hashSync('admin123', 10);
        db.prepare(`
            INSERT INTO users (id, username, email, phone, password_hash, coins, reward_points, role, referral_code)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run('admin-1', 'Admin', 'admin@snooker.com', '0999999999', adminPassword, 99999, 0, 'admin', 'ADMIN001');

        // Create demo user (phone: 0812345678, password: user123)
        const userPassword = bcrypt.hashSync('user123', 10);
        db.prepare(`
            INSERT INTO users (id, username, email, phone, password_hash, coins, reward_points, role, total_bets, won_bets, lost_bets, referral_code)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run('user-1', 'SnookerFan', 'user@snooker.com', '0812345678', userPassword, 5000, 1250, 'user', 45, 28, 17, 'USER0001');

        // Create sample matches
        db.prepare(`
            INSERT INTO matches (id, tournament, player1_name, player1_avatar, player2_name, player2_avatar, status, score_player1, price_fraction, fav_side, live_url, total_games)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            'match-1',
            'Thailand Snooker Ranking 2025',
            'เทพไชยา อุ่นหนู',
            'https://api.dicebear.com/7.x/avataaars/svg?seed=Thep',
            'นพพล แสงคำ',
            'https://api.dicebear.com/7.x/avataaars/svg?seed=Noppon',
            'LIVE',
            2,
            '5/4',
            'P1',
            'https://www.youtube.com/watch?v=gR6H65ZEt-g',
            9
        );

        db.prepare(`
            INSERT INTO matches (id, tournament, player1_name, player1_avatar, player2_name, player2_avatar, status, score_player1, price_fraction, fav_side, total_games)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            'match-2',
            'World Championship 2025',
            "Ronnie O'Sullivan",
            'https://api.dicebear.com/7.x/avataaars/svg?seed=Ronnie',
            'Judd Trump',
            'https://api.dicebear.com/7.x/avataaars/svg?seed=Judd',
            'UPCOMING',
            1,
            '10/9',
            'P2',
            9
        );

        console.log('Database seeded successfully!');
    }
};

seedDatabase();

export default db;
