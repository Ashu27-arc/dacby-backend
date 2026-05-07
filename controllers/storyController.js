const Story = require('../models/Story');
const User = require('../models/User');
const { scrapeHackerNews } = require('../services/scraperService');

// @desc    Get all stories
// @route   GET /api/stories
// @access  Public
const getStories = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const total = await Story.countDocuments();
  const stories = await Story.find()
    .sort({ points: -1 })
    .skip(skip)
    .limit(limit);

  res.status(200).json({
    stories,
    page,
    pages: Math.ceil(total / limit),
    total,
  });
};

// @desc    Get single story
// @route   GET /api/stories/:id
// @access  Public
const getStoryById = async (req, res) => {
  const story = await Story.findById(req.params.id);

  if (!story) {
    res.status(404);
    throw new Error('Story not found');
  }

  res.status(200).json(story);
};

// @desc    Toggle bookmark for a story
// @route   POST /api/stories/:id/bookmark
// @access  Private
const toggleBookmark = async (req, res) => {
  const storyId = req.params.id;
  const user = await User.findById(req.user.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const isBookmarked = user.bookmarks.includes(storyId);

  if (isBookmarked) {
    user.bookmarks = user.bookmarks.filter((id) => id.toString() !== storyId);
  } else {
    user.bookmarks.push(storyId);
  }

  await user.save();

  res.status(200).json({
    message: isBookmarked ? 'Bookmark removed' : 'Bookmark added',
    bookmarks: user.bookmarks,
  });
};

// @desc    Get bookmarked stories
// @route   GET /api/stories/bookmarks
// @access  Private
const getBookmarkedStories = async (req, res) => {
  const user = await User.findById(req.user.id).populate('bookmarks');
  
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  res.status(200).json(user.bookmarks);
};

// @desc    Manual trigger for scraping
// @route   POST /api/scrape
// @access  Public
const triggerScrape = async (req, res) => {
  try {
    const result = await scrapeHackerNews();
    res.status(200).json({
      message: 'Scraping completed successfully',
      result,
    });
  } catch (error) {
    res.status(500);
    throw new Error('Scraping failed');
  }
};

module.exports = {
  getStories,
  getStoryById,
  toggleBookmark,
  getBookmarkedStories,
  triggerScrape,
};
