const db = require('../config/db');

const Notification = {
    // Créer une notification pour un utilisateur
    create: async (userId, type, referenceId, message) => {
        const query = 'INSERT INTO notifications (user_id, type, reference_id, message) VALUES (?, ?, ?, ?)';
        const [result] = await db.execute(query, [userId, type, referenceId, message]);
        return result.insertId;
    },

    findById: async (id) => {
        const [rows] = await db.execute('SELECT * FROM notifications WHERE id = ?', [id]);
        return rows[0];
    },

    // Les 30 dernières notifications d'un utilisateur
    findRecentForUser: async (userId) => {
        const query = 'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30';
        const [rows] = await db.execute(query, [userId]);
        return rows;
    },

    countUnread: async (userId) => {
        const [rows] = await db.execute('SELECT COUNT(*) as total FROM notifications WHERE user_id = ? AND is_read = 0', [userId]);
        return rows[0].total;
    },

    markAsRead: async (id, userId) => {
        const query = 'UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?';
        const [result] = await db.execute(query, [id, userId]);
        return result.affectedRows > 0;
    },

    markAllAsRead: async (userId) => {
        await db.execute('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [userId]);
    }
};

module.exports = Notification;
