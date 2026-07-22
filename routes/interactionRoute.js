const express = require('express');
const router = express.Router();
const interactionController = require('../controllers/interactionController');
const isAuthenticated = require('../middleware/authMiddleware');

// Toutes les routes sont sécurisées et nécessitent une session active
router.post('/posts/:postId/like', isAuthenticated, interactionController.toggleLike);
router.post('/posts/:postId/comment', isAuthenticated, interactionController.addComment);
router.get('/posts/:postId/comments', isAuthenticated, interactionController.getComments);
router.delete('/comments/:commentId', isAuthenticated, interactionController.deleteComment);

module.exports = router;