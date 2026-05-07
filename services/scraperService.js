const axios = require('axios');
const cheerio = require('cheerio');
const Story = require('../models/Story');

const scrapeHackerNews = async () => {
  try {
    const { data } = await axios.get('https://news.ycombinator.com/');
    const $ = cheerio.load(data);
    const stories = [];

    $('.athing').slice(0, 10).each((i, element) => {
      const id = $(element).attr('id');
      const titleElement = $(element).find('.titleline > a');
      const title = titleElement.text();
      const url = titleElement.attr('href');
      
      const subtext = $(element).next();
      const points = parseInt(subtext.find('.score').text().split(' ')[0]) || 0;
      const author = subtext.find('.hnuser').text() || 'N/A';
      const postedAt = subtext.find('.age').attr('title') || subtext.find('.age').text();

      stories.push({
        storyId: id,
        title,
        url,
        points,
        author,
        postedAt,
      });
    });

    // Save to DB, avoiding duplicates
    let savedCount = 0;
    for (const story of stories) {
      const exists = await Story.findOne({ storyId: story.storyId });
      if (!exists) {
        await Story.create(story);
        savedCount++;
      } else {
        // Update existing story points/title if needed
        await Story.findOneAndUpdate({ storyId: story.storyId }, story);
      }
    }

    return { total: stories.length, new: savedCount };
  } catch (error) {
    console.error(`Scraping Error: ${error.message}`);
    throw error;
  }
};

module.exports = { scrapeHackerNews };
