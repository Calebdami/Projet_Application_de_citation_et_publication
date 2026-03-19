import Bookmark from '../models/Bookmark.js';
import Quote from '../models/Quote.js';

// Add a quote to bookmarks
const addBookmark = async (req, res) => {
  try {
    const { quoteId } = req.params;

    // Check if quote exists
    const quote = await Quote.findById(quoteId);
    if (!quote) {
      return res.status(404).json({ message: 'Quote not found' });
    }

    // Check if user already bookmarked this quote
    const existingBookmark = await Bookmark.findOne({
      user: req.user._id,
      quote: quoteId
    });

    if (existingBookmark) {
      return res.status(400).json({ message: 'Quote already in your bookmarks' });
    }

    // Create bookmark
    const bookmark = new Bookmark({
      user: req.user._id,
      quote: quoteId
    });

    await bookmark.save();

    res.status(201).json({ message: 'Quote added to bookmarks' });
  } catch (error) {
    console.error('Add bookmark error:', error);
    res.status(500).json({ message: 'Server error while adding bookmark' });
  }
};

// Remove a quote from bookmarks
const removeBookmark = async (req, res) => {
  try {
    const { quoteId } = req.params;

    // Find and delete the bookmark
    const bookmark = await Bookmark.findOneAndDelete({
      user: req.user._id,
      quote: quoteId
    });

    if (!bookmark) {
      return res.status(400).json({ message: 'Quote not in your bookmarks' });
    }

    res.json({ message: 'Quote removed from bookmarks' });
  } catch (error) {
    console.error('Remove bookmark error:', error);
    res.status(500).json({ message: 'Server error while removing bookmark' });
  }
};

// Get bookmark status for a quote
const getBookmarkStatus = async (req, res) => {
  try {
    const { quoteId } = req.params;

    const bookmark = await Bookmark.findOne({
      user: req.user._id,
      quote: quoteId
    });

    const isBookmarked = !!bookmark;

    res.json({ isBookmarked });
  } catch (error) {
    console.error('Get bookmark status error:', error);
    res.status(500).json({ message: 'Server error while checking bookmark status' });
  }
};

// Get all bookmarks for current user
const getMyBookmarks = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const bookmarks = await Bookmark.find({ user: req.user._id })
      .populate({
        path: 'quote',
        populate: {
          path: 'author',
          select: 'username avatar'
        }
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Bookmark.countDocuments({ user: req.user._id });

    res.json({
      bookmarks,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get bookmarks error:', error);
    res.status(500).json({ message: 'Server error while fetching bookmarks' });
  }
};

// Get bookmarked quotes only (without bookmark metadata)
const getBookmarkedQuotes = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const bookmarks = await Bookmark.find({ user: req.user.id })
      .populate({
        path: 'quote',
        populate: {
          path: 'author',
          select: 'username avatar'
        }
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const quotes = bookmarks.map(bookmark => bookmark.quote);
    const total = await Bookmark.countDocuments({ user: req.user.id });

    res.json({
      quotes,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get bookmarked quotes error:', error);
    res.status(500).json({ message: 'Server error while fetching bookmarked quotes' });
  }
};

export {
  addBookmark,
  removeBookmark,
  getBookmarkStatus,
  getMyBookmarks,
  getBookmarkedQuotes
};
