const express = require('express');
const router = express.Router();
const storyController = require('../controllers/storyController');
const isAuthenticated = require('../middleware/authMiddleware');
const { makeUploader } = require('../middleware/uploadMedia');

const uploadStoryMedia = makeUploader('stories');

router.get('/', isAuthenticated, storyController.getStories);
router.post('/', isAuthenticated, uploadStoryMedia.single('media'), storyController.createStory);
router.post('/:id/view', isAuthenticated, storyController.viewStory);
router.get('/:id/viewers', isAuthenticated, storyController.getStoryViewers);
router.delete('/:id', isAuthenticated, storyController.deleteStory);

module.exports = router;
