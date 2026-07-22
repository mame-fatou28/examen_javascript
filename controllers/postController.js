const Post = require('../models/postModel');

// Récupérer tous les posts
exports.getAllPosts = async (req, res) => {
    try {
        const posts = await Post.findAll(req.session.userId);
        return res.status(200).json({ success: true, posts });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Erreur lors de la récupération du flux." });
    }
};

// Créer un post (texte + éventuellement une image ou une vidéo/reel uploadée)
exports.createPost = async (req, res) => {
    try {
        const { content } = req.body;
        const userId = req.session.userId;

        // Fichier uploadé (multer) ou lien direct envoyé en JSON (compat. ascendante)
        const image = req.file ? `/uploads/posts/${req.file.filename}` : (req.body.image || null);

        if (!content && !image) {
            return res.status(400).json({ success: false, message: "Votre publication ne peut pas être vide." });
        }

        const postId = await Post.create(userId, content, image);
        return res.status(201).json({ success: true, message: "Publication partagée !", postId });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Erreur lors de la création du post." });
    }
};

// Modifier un post
exports.updatePost = async (req, res) => {
    try {
        const { id } = req.params;
        const { content, image } = req.body;
        const userId = req.session.userId;

        // Vérifier si le post existe
        const post = await Post.findById(id);
        if (!post) {
            return res.status(404).json({ success: false, message: "Publication introuvable." });
        }

        // Vérifier que l'utilisateur est bien l'auteur (sécurité importante)
        if (post.user_id !== userId) {
            return res.status(403).json({ success: false, message: "Vous n'avez pas l'autorisation de modifier ce post." });
        }

        await Post.update(id, content, image);
        return res.status(200).json({ success: true, message: "Publication mise à jour !" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Erreur lors de la modification." });
    }
};

// Supprimer un post
exports.deletePost = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.session.userId;

        const post = await Post.findById(id);
        if (!post) {
            return res.status(404).json({ success: false, message: "Publication introuvable." });
        }

        // Vérifier que l'utilisateur est bien l'auteur
        if (post.user_id !== userId) {
            return res.status(403).json({ success: false, message: "Vous n'avez pas l'autorisation de supprimer ce post." });
        }

        await Post.delete(id);
        return res.status(200).json({ success: true, message: "Publication supprimée." });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Erreur lors de la suppression." });
    }
};

// Partager une publication existante (avec légende optionnelle)
exports.sharePost = async (req, res) => {
    try {
        const { id } = req.params; // id du post d'origine
        const { content } = req.body;
        const userId = req.session.userId;

        const originalPost = await Post.findById(id);
        if (!originalPost) {
            return res.status(404).json({ success: false, message: "Publication introuvable." });
        }

        // On ne partage jamais un partage : on repointe toujours vers le post d'origine réel
        const rootPostId = originalPost.shared_post_id || originalPost.id;

        const sharePostId = await Post.create(userId, content || null, null, rootPostId);
        await Post.recordShare(rootPostId, sharePostId, userId);

        return res.status(201).json({ success: true, message: "Publication partagée !", postId: sharePostId });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Erreur lors du partage de la publication." });
    }
};
