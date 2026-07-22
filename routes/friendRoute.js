const express = require('express');
const router = express.Router();
const friendController = require('../controllers/friendController');
const isAuthenticated = require('../middleware/authMiddleware');

router.get('/search', isAuthenticated, friendController.searchUsers);
router.get('/suggestions', isAuthenticated, friendController.getSuggestions);
router.post('/request', isAuthenticated, friendController.sendFriendRequest);
router.post('/respond', isAuthenticated, friendController.respondToRequest);
router.get('/list', isAuthenticated, friendController.getFriendsAndRequests);
router.delete('/:friendId', isAuthenticated, friendController.removeFriend);

module.exports = router;