const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const isAuthenticated = require('../middleware/authMiddleware');

router.get('/', isAuthenticated, notificationController.getNotifications);
router.get('/unread-count', isAuthenticated, notificationController.getUnreadCount);
router.post('/:id/read', isAuthenticated, notificationController.markAsRead);
router.post('/read-all', isAuthenticated, notificationController.markAllAsRead);

module.exports = router;
