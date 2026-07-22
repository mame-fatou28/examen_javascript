const db = require('../config/db');

const Message = {
    // Enregistrer un nouveau message (texte, vocal ou image)
    create: async (senderId, receiverId, content, messageType = 'text', mediaUrl = null, duration = null) => {
        const query = 'INSERT INTO messages (sender_id, receiver_id, content, message_type, media_url, duration) VALUES (?, ?, ?, ?, ?, ?)';
        const [result] = await db.execute(query, [senderId, receiverId, content, messageType, mediaUrl, duration]);
        return result.insertId;
    },

    // Récupérer le fil de discussion entre deux utilisateurs
    getConversation: async (userId1, userId2) => {
        const query = `
            SELECT id, sender_id, receiver_id, content, message_type, media_url, duration, is_read, created_at 
            FROM messages 
            WHERE (sender_id = ? AND receiver_id = ?) 
                OR (sender_id = ? AND receiver_id = ?)
            ORDER BY created_at ASC
        `;
        const [rows] = await db.execute(query, [userId1, userId2, userId2, userId1]);
        return rows;
    },

    // Récupérer un message spécifique par son ID (utile après insertion)
    findById: async (messageId) => {
        const query = 'SELECT * FROM messages WHERE id = ?';
        const [rows] = await db.execute(query, [messageId]);
        return rows[0];
    }
};

module.exports = Message;
