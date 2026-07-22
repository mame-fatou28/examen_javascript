const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const isAuthenticated = require('../middleware/authMiddleware');
const { makeUploader } = require('../middleware/uploadMedia');

const uploadPostMedia = makeUploader('posts');

// Toutes ces routes requièrent d'être connecté
router.get('/', isAuthenticated, postController.getAllPosts);
router.post('/', isAuthenticated, uploadPostMedia.single('media'), postController.createPost);
router.put('/:id', isAuthenticated, postController.updatePost);
router.delete('/:id', isAuthenticated, postController.deletePost);
router.post('/:id/share', isAuthenticated, postController.sharePost);

module.exports = router;
