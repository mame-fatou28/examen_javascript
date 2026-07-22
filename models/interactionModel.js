const db = require('../config/db');

const Interaction = {
    // --- LIKES ---
    // Vérifier si un utilisateur a déjà liké un post
    checkLike: async (postId, userId) => {
        const query = 'SELECT id FROM likes WHERE post_id = ? AND user_id = ?';
        const [rows] = await db.execute(query, [postId, userId]);
        return rows.length > 0;
    },

    // Ajouter un like
    addLike: async (postId, userId) => {
        const query = 'INSERT INTO likes (post_id, user_id) VALUES (?, ?)';
        const [result] = await db.execute(query, [postId, userId]);
        return result.insertId;
    },

    // Supprimer un like
    removeLike: async (postId, userId) => {
        const query = 'DELETE FROM likes WHERE post_id = ? AND user_id = ?';
        const [result] = await db.execute(query, [postId, userId]);
        return result.affectedRows > 0;
    },

    // Compter les likes d'un post
    countLikes: async (postId) => {
        const query = 'SELECT COUNT(*) as total FROM likes WHERE post_id = ?';
        const [rows] = await db.execute(query, [postId]);
        return rows[0].total;
    },

    // --- COMMENTAIRES ---
    // Créer un commentaire
    createComment: async (postId, userId, content) => {
        const query = 'INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)';
        const [result] = await db.execute(query, [postId, userId, content]);
        return result.insertId;
    },

    // Récupérer les commentaires d'un post avec le nom de l'auteur
    findCommentsByPost: async (postId) => {
        const query = `
            SELECT comments.*, users.fullname, users.profile_picture 
            FROM comments 
            JOIN users ON comments.user_id = users.id 
            WHERE comments.post_id = ? 
            ORDER BY comments.created_at ASC
        `;
        const [rows] = await db.execute(query, [postId]);
        return rows;
    },

    // Trouver un commentaire par ID (pour validation)
    findCommentById: async (commentId) => {
        const query = 'SELECT * FROM comments WHERE id = ?';
        const [rows] = await db.execute(query, [commentId]);
        return rows[0];
    },

    // Supprimer un commentaire
    deleteComment: async (commentId) => {
        const query = 'DELETE FROM comments WHERE id = ?';
        const [result] = await db.execute(query, [commentId]);
        return result.affectedRows > 0;
    }
};

module.exports = Interaction;