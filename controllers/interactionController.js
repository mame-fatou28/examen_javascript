const Interaction = require('../models/interactionModel');

// Basculer un Like (Ajoute si absent, supprime si présent)
exports.toggleLike = async (req, res) => {
    try {
        const { postId } = req.params;
        const userId = req.session.userId;

        const hasLiked = await Interaction.checkLike(postId, userId);

        if (hasLiked) {
            await Interaction.removeLike(postId, userId);
            const totalLikes = await Interaction.countLikes(postId);
            return res.status(200).json({ success: true, liked: false, totalLikes });
        } else {
            await Interaction.addLike(postId, userId);
            const totalLikes = await Interaction.countLikes(postId);
            
            // Note : C'est ici qu'on déclenchera une notification à l'Étape 7 !
            
            return res.status(200).json({ success: true, liked: true, totalLikes });
        }
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Erreur lors du traitement du like." });
    }
};

// Ajouter un commentaire
exports.addComment = async (req, res) => {
    try {
        const { postId } = req.params;
        const { content } = req.body;
        const userId = req.session.userId;

        if (!content || content.trim() === "") {
            return res.status(400).json({ success: false, message: "Le commentaire ne peut pas être vide." });
        }

        await Interaction.createComment(postId, userId, content);
        return res.status(201).json({ success: true, message: "Commentaire ajouté !" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Erreur lors de l'ajout du commentaire." });
    }
};

// Récupérer les commentaires d'un post
exports.getComments = async (req, res) => {
    try {
        const { postId } = req.params;
        const comments = await Interaction.findCommentsByPost(postId);
        return res.status(200).json({ success: true, comments });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Erreur lors de la récupération des commentaires." });
    }
};

// Supprimer un commentaire
exports.deleteComment = async (req, res) => {
    try {
        const { commentId } = req.params;
        const userId = req.session.userId;

        const comment = await Interaction.findCommentById(commentId);
        if (!comment) {
            return res.status(404).json({ success: false, message: "Commentaire introuvable." });
        }

        // Vérification de sécurité : Seul l'auteur peut le supprimer
        if (comment.user_id !== userId) {
            return res.status(403).json({ success: false, message: "Action non autorisée." });
        }

        await Interaction.deleteComment(commentId);
        return res.status(200).json({ success: true, message: "Commentaire supprimé." });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Erreur lors de la suppression." });
    }
};