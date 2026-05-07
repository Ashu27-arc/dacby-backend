const mongoose = require('mongoose');

const storySchema = mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    url: {
      type: String,
      required: true,
      unique: true, // Avoid duplicate stories
    },
    points: {
      type: Number,
      default: 0,
    },
    author: {
      type: String,
      required: true,
    },
    postedAt: {
      type: String, // Storing as string from scraping or Date if parsed
      required: true,
    },
    storyId: {
      type: String, // HN internal ID to help avoid duplicates
      unique: true,
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Story', storySchema);
