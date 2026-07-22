const Friend = require('../models/friendModel');

// Rechercher des utilisateurs
exports.searchUsers = async (req, res) => {
    try {
        const { q } = req.query;
        const currentUserId = req.session.userId;

        if (!q || q.trim() === "") {
            return res.status(400).json({ success: false, message: "Requête vide." });
        }

        const users = await Friend.searchUsers(q, currentUserId);
        
        // Pour chaque utilisateur trouvé, on va greffer le statut de relation actuel
        const usersWithRelation = await Promise.all(users.map(async (user) => {
            const relation = await Friend.checkRelation(currentUserId, user.id);
            return {
                ...user,
                relation: relation ? { status: relation.status, sender_id: relation.requester_id } : null
            };
        }));

        return res.status(200).json({ success: true, users: usersWithRelation });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Erreur lors de la recherche." });
    }
};

// Envoyer une demande d'ami
exports.sendFriendRequest = async (req, res) => {
    try {
        const { targetUserId } = req.body;
        const currentUserId = req.session.userId;

        if (parseInt(targetUserId) === currentUserId) {
            return res.status(400).json({ success: false, message: "Vous ne pouvez pas vous ajouter vous-même." });
        }

        const existingRelation = await Friend.checkRelation(currentUserId, targetUserId);
        if (existingRelation) {
            return res.status(400).json({ success: false, message: "Une relation ou demande existe déjà." });
        }

        await Friend.sendRequest(currentUserId, targetUserId);
        return res.status(201).json({ success: true, message: "Demande d'ami envoyée !" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Erreur lors de l'envoi de la demande." });
    }
};

// Répondre à une demande (Accepter ou Refuser)
exports.respondToRequest = async (req, res) => {
    try {
        const { requestId, action } = req.body; // action: 'accepted' ou 'declined'
        const currentUserId = req.session.userId;

        const request = await Friend.findRequestById(requestId);
        if (!request) {
            return res.status(404).json({ success: false, message: "Demande introuvable." });
        }

        // Sécurité : Seul le destinataire de la demande peut y répondre[cite: 1]
        if (request.addressee_id !== currentUserId) {
            return res.status(403).json({ success: false, message: "Action non autorisée." });
        }

        if (action === 'accepted' || action === 'declined') { // Modifier le statut[cite: 1]
            // La colonne `status` de la table `friends` accepte 'pending' | 'accepted' | 'rejected'
            const dbStatus = action === 'declined' ? 'rejected' : 'accepted';
            await Friend.updateStatus(requestId, dbStatus);
            return res.status(200).json({ success: true, message: `Demande ${action === 'accepted' ? 'acceptée' : 'refusée'}.` });
        } else {
            return res.status(400).json({ success: false, message: "Action invalide." });
        }
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Erreur lors du traitement." });
    }
};

// Récupérer la liste d'amis et demandes en attente[cite: 1]
exports.getFriendsAndRequests = async (req, res) => {
    try {
        const currentUserId = req.session.userId;
        const requests = await Friend.getPendingRequests(currentUserId);
        const friends = await Friend.getFriendsList(currentUserId);

        return res.status(200).json({ success: true, requests, friends });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Erreur lors du chargement des relations." });
    }
};

// Suggestions d'amis (colonne "Suggestions pour vous")
exports.getSuggestions = async (req, res) => {
    try {
        const currentUserId = req.session.userId;
        const suggestions = await Friend.getSuggestions(currentUserId, 5);
        return res.status(200).json({ success: true, suggestions });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Erreur lors du chargement des suggestions." });
    }
};

// Supprimer un ami[cite: 1]
exports.removeFriend = async (req, res) => {
    try {
        const { friendId } = req.params;
        const currentUserId = req.session.userId;

        await Friend.deleteFriend(currentUserId, friendId);
        return res.status(200).json({ success: true, message: "Ami supprimé de votre liste." });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Erreur lors de la suppression." });
    }
};