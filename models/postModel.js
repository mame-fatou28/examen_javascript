const db = require('../config/db');

const Post = {
    // Créer une nouvelle publication
    create: async (userId, content, image, sharedPostId = null) => {
        const query = 'INSERT INTO posts (user_id, content, image, shared_post_id) VALUES (?, ?, ?, ?)';
        const [result] = await db.execute(query, [userId, content, image || null, sharedPostId || null]);
        return result.insertId;
    },

    // Récupérer toutes les publications avec le nom de l'auteur (pour le fil d'actualité)
    // Inclut, le cas échéant, les infos de la publication d'origine partagée
    findAll: async (currentUserId) => {
        const query = `
            SELECT posts.*, users.fullname, users.profile_picture,
            (SELECT COUNT(*) FROM likes WHERE likes.post_id = posts.id) as total_likes,
            (SELECT COUNT(*) FROM likes WHERE likes.post_id = posts.id AND likes.user_id = ?) as has_liked,
            (SELECT COUNT(*) FROM post_shares WHERE post_shares.original_post_id = posts.id) as total_shares,
            orig.id as orig_id, orig.content as orig_content, orig.image as orig_image,
            orig.created_at as orig_created_at,
            orig_user.fullname as orig_fullname, orig_user.profile_picture as orig_profile_picture
            FROM posts 
            JOIN users ON posts.user_id = users.id 
            LEFT JOIN posts orig ON posts.shared_post_id = orig.id
            LEFT JOIN users orig_user ON orig.user_id = orig_user.id
            ORDER BY posts.created_at DESC
        `;
        const [rows] = await db.execute(query, [currentUserId]);
        return rows;
    },

    // Récupérer une publication spécifique par son ID
    findById: async (id) => {
        const [rows] = await db.execute('SELECT * FROM posts WHERE id = ?', [id]);
        return rows[0];
    },

    // Modifier une publication
    update: async (id, content, image) => {
        const query = 'UPDATE posts SET content = ?, image = ? WHERE id = ?';
        const [result] = await db.execute(query, [content, image || null, id]);
        return result.affectedRows > 0;
    },

    // Supprimer une publication
    delete: async (id) => {
        const [result] = await db.execute('DELETE FROM posts WHERE id = ?', [id]);
        return result.affectedRows > 0;
    },

    // Enregistrer le lien entre le post-partage et le post d'origine
    recordShare: async (originalPostId, sharePostId, userId) => {
        const query = 'INSERT INTO post_shares (original_post_id, share_post_id, user_id) VALUES (?, ?, ?)';
        const [result] = await db.execute(query, [originalPostId, sharePostId, userId]);
        return result.insertId;
    }
};

module.exports = Post;
