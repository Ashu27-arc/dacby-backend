const express = require('express');
const router = express.Router();
const {
  getStories,
  getStoryById,
  toggleBookmark,
  getBookmarkedStories,
  triggerScrape,
} = require('../controllers/storyController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getStories);
router.post('/scrape', triggerScrape);
router.get('/bookmarks', protect, getBookmarkedStories);
router.get('/:id', getStoryById);
router.post('/:id/bookmark', protect, toggleBookmark);

module.exports = router;
