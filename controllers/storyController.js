const Story = require('../models/storyModel');
const { mediaTypeFromMimetype } = require('../middleware/uploadMedia');

// Récupérer les stories actives (miennes + mes amis), groupées par auteur
exports.getStories = async (req, res) => {
    try {
        const currentUserId = req.session.userId;
        const stories = await Story.findActiveForUser(currentUserId);

        // Regroupement par utilisateur pour l'affichage en "bulles"
        const grouped = {};
        stories.forEach(s => {
            if (!grouped[s.user_id]) {
                grouped[s.user_id] = {
                    user_id: s.user_id,
                    fullname: s.fullname,
                    profile_picture: s.profile_picture,
                    all_viewed: true,
                    stories: []
                };
            }
            grouped[s.user_id].stories.push(s);
            if (!s.has_viewed) grouped[s.user_id].all_viewed = false;
        });

        // Mes propres stories en premier
        const result = Object.values(grouped).sort((a, b) => {
            if (a.user_id === currentUserId) return -1;
            if (b.user_id === currentUserId) return 1;
            return 0;
        });

        return res.status(200).json({ success: true, stories: result });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Erreur lors du chargement des stories." });
    }
};

// Publier une nouvelle story (image ou vidéo)
exports.createStory = async (req, res) => {
    try {
        const userId = req.session.userId;
        const { caption } = req.body;

        if (!req.file) {
            return res.status(400).json({ success: false, message: "Aucun média fourni pour la story." });
        }

        const mediaUrl = `/uploads/stories/${req.file.filename}`;
        const mediaType = mediaTypeFromMimetype(req.file.mimetype);

        const storyId = await Story.create(userId, mediaUrl, mediaType, caption);
        return res.status(201).json({ success: true, message: "Story publiée !", storyId });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Erreur lors de la publication de la story." });
    }
};

// Marquer une story comme vue
exports.viewStory = async (req, res) => {
    try {
        const { id } = req.params;
        const viewerId = req.session.userId;

        const story = await Story.findById(id);
        if (!story) {
            return res.status(404).json({ success: false, message: "Story introuvable." });
        }

        // Un auteur n'a pas besoin d'enregistrer sa propre vue
        if (story.user_id !== viewerId) {
            await Story.markViewed(id, viewerId);
        }

        return res.status(200).json({ success: true });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Erreur lors de l'enregistrement de la vue." });
    }
};

// Récupérer la liste des personnes ayant vu ma story
exports.getStoryViewers = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.session.userId;

        const story = await Story.findById(id);
        if (!story) {
            return res.status(404).json({ success: false, message: "Story introuvable." });
        }
        if (story.user_id !== userId) {
            return res.status(403).json({ success: false, message: "Vous ne pouvez voir que les vues de vos propres stories." });
        }

        const viewers = await Story.getViewers(id);
        return res.status(200).json({ success: true, viewers });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Erreur lors de la récupération des vues." });
    }
};

// Supprimer sa propre story
exports.deleteStory = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.session.userId;

        const story = await Story.findById(id);
        if (!story) {
            return res.status(404).json({ success: false, message: "Story introuvable." });
        }
        if (story.user_id !== userId) {
            return res.status(403).json({ success: false, message: "Vous n'avez pas l'autorisation de supprimer cette story." });
        }

        await Story.delete(id);
        return res.status(200).json({ success: true, message: "Story supprimée." });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Erreur lors de la suppression." });
    }
};
