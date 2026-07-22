const Message = require('../models/messageModel');

// Charger l'historique des messages avec un ami
exports.getChatHistory = async (req, res) => {
    try {
        const currentUserId = req.session.userId;
        const { friendId } = req.params;

        if (!friendId) {
            return res.status(400).json({ success: false, message: "ID de l'ami manquant." });
        }

        const messages = await Message.getConversation(currentUserId, friendId);
        return res.status(200).json({ success: true, messages });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Erreur lors du chargement des messages." });
    }
};

// Uploader un message vocal (fichier audio) et retourner son URL
// Le message est ensuite envoyé en temps réel via Socket.IO (voir chatSocket.js)
exports.uploadVoiceMessage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: "Aucun fichier audio reçu." });
        }

        const audioUrl = `/uploads/audio/${req.file.filename}`;
        return res.status(201).json({ success: true, audioUrl });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Erreur lors de l'envoi du message vocal." });
    }
};
