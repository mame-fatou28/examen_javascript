const db = require('../config/db');

const Friend = {
    // Envoyer une demande d'ami
    sendRequest: async (userId1, userId2) => {
        const query = 'INSERT INTO friends (requester_id, addressee_id, status) VALUES (?, ?, "pending")';
        const [result] = await db.execute(query, [userId1, userId2]);
        return result.insertId;
    },

    // Vérifier l'état d'une relation existante entre deux utilisateurs
    checkRelation: async (userId1, userId2) => {
        const query = `
            SELECT * FROM friends 
            WHERE (requester_id = ? AND addressee_id = ?) 
               OR (requester_id = ? AND addressee_id = ?)
        `;
        const [rows] = await db.execute(query, [userId1, userId2, userId2, userId1]);
        return rows[0];
    },

    // Mettre à jour le statut (Accepter ou Refuser)
    updateStatus: async (requestId, status) => {
        const query = 'UPDATE friends SET status = ? WHERE id = ?';
        const [result] = await db.execute(query, [status, requestId]);
        return result.affectedRows > 0;
    },

    // Trouver une demande par son ID
    findRequestById: async (requestId) => {
        const query = 'SELECT * FROM friends WHERE id = ?';
        const [rows] = await db.execute(query, [requestId]);
        return rows[0];
    },

    // Supprimer une amitié ou une demande
    deleteFriend: async (userId1, userId2) => {
        const query = `
            DELETE FROM friends 
            WHERE (requester_id = ? AND addressee_id = ?) 
               OR (requester_id = ? AND addressee_id = ?)
        `;
        const [result] = await db.execute(query, [userId1, userId2, userId2, userId1]);
        return result.affectedRows > 0;
    },

    // Récupérer les demandes d'amis en attente reçues
    getPendingRequests: async (userId) => {
        const query = `
            SELECT friends.id as request_id, users.id as user_id, users.fullname, users.profile_picture 
            FROM friends 
            JOIN users ON friends.requester_id = users.id 
            WHERE friends.addressee_id = ? AND friends.status = 'pending'
        `;
        const [rows] = await db.execute(query, [userId]);
        return rows;
    },

    // Récupérer la liste complète des amis validés
    getFriendsList: async (userId) => {
        const query = `
            SELECT users.id, users.fullname, users.profile_picture 
            FROM friends 
            JOIN users ON (friends.requester_id = users.id OR friends.addressee_id = users.id)
            WHERE (friends.requester_id = ? OR friends.addressee_id = ?) 
                AND friends.status = 'accepted' 
                AND users.id != ?
        `;
        const [rows] = await db.execute(query, [userId, userId, userId]);
        return rows;
    },

    // Moteur de recherche d'utilisateurs (Exigence n°7)
    searchUsers: async (searchQuery, currentUserId) => {
        const query = `
            SELECT id, fullname, profile_picture 
            FROM users 
            WHERE fullname LIKE ? AND id != ?
            LIMIT 20
        `;
        const [rows] = await db.execute(query, [`%${searchQuery}%`, currentUserId]);
        return rows;
    },

    // Suggestions d'utilisateurs à ajouter (aucune relation existante, ni en attente)
    getSuggestions: async (currentUserId, limit) => {
        const safeLimit = parseInt(limit, 10) || 5;
        const query = `
            SELECT id, fullname, profile_picture
            FROM users
            WHERE id != ?
              AND id NOT IN (
                  SELECT requester_id FROM friends WHERE addressee_id = ?
                  UNION
                  SELECT addressee_id FROM friends WHERE requester_id = ?
              )
            ORDER BY RAND()
            LIMIT ${safeLimit}
        `;
        const [rows] = await db.execute(query, [currentUserId, currentUserId, currentUserId]);
        return rows;
    }
};

module.exports = Friend;