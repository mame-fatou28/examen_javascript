const db = require('../config/db');

const Story = {
    // Créer une nouvelle story, expire dans 24h
    create: async (userId, mediaUrl, mediaType, caption) => {
        const query = `
            INSERT INTO stories (user_id, media_url, media_type, caption, expires_at)
            VALUES (?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 24 HOUR))
        `;
        const [result] = await db.execute(query, [userId, mediaUrl, mediaType, caption || null]);
        return result.insertId;
    },

    // Stories actives (non expirées) de l'utilisateur courant + de ses amis acceptés
    findActiveForUser: async (currentUserId) => {
        const query = `
            SELECT stories.*, users.fullname, users.profile_picture,
            (SELECT COUNT(*) FROM story_views WHERE story_views.story_id = stories.id) as total_views,
            (SELECT COUNT(*) FROM story_views WHERE story_views.story_id = stories.id AND story_views.viewer_id = ?) as has_viewed
            FROM stories
            JOIN users ON stories.user_id = users.id
            WHERE stories.expires_at > NOW()
              AND (
                stories.user_id = ?
                OR stories.user_id IN (
                    SELECT addressee_id FROM friends WHERE requester_id = ? AND status = 'accepted'
                    UNION
                    SELECT requester_id FROM friends WHERE addressee_id = ? AND status = 'accepted'
                )
              )
            ORDER BY stories.created_at ASC
        `;
        const [rows] = await db.execute(query, [currentUserId, currentUserId, currentUserId, currentUserId]);
        return rows;
    },

    findById: async (id) => {
        const [rows] = await db.execute('SELECT * FROM stories WHERE id = ?', [id]);
        return rows[0];
    },

    delete: async (id) => {
        const [result] = await db.execute('DELETE FROM stories WHERE id = ?', [id]);
        return result.affectedRows > 0;
    },

    // Marquer une story comme vue par un utilisateur (ignore si déjà vue)
    markViewed: async (storyId, viewerId) => {
        const query = `
            INSERT INTO story_views (story_id, viewer_id) VALUES (?, ?)
            ON DUPLICATE KEY UPDATE viewed_at = viewed_at
        `;
        await db.execute(query, [storyId, viewerId]);
    },

    // Liste des personnes ayant vu une story (pour son propre auteur)
    getViewers: async (storyId) => {
        const query = `
            SELECT users.id, users.fullname, users.profile_picture, story_views.viewed_at
            FROM story_views
            JOIN users ON story_views.viewer_id = users.id
            WHERE story_views.story_id = ?
            ORDER BY story_views.viewed_at DESC
        `;
        const [rows] = await db.execute(query, [storyId]);
        return rows;
    }
};

module.exports = Story;
