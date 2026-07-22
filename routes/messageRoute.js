const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const isAuthenticated = require('../middleware/authMiddleware');
const uploadAudio = require('../middleware/uploadAudio');

// Route pour charger l'historique
router.get('/history/:friendId', isAuthenticated, messageController.getChatHistory);

// Route pour uploader un message vocal (renvoie l'URL du fichier)
router.post('/upload-voice', isAuthenticated, uploadAudio.single('audio'), messageController.uploadVoiceMessage);

module.exports = router;
