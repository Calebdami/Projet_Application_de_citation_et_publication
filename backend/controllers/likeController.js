import Like from '../models/Like.js';
import Quote from '../models/Quote.js';

// Like a quote
const likeQuote = async (req, res) => {
  try {
    const { quoteId } = req.params;

    // Check if quote exists
    const quote = await Quote.findById(quoteId);
    if (!quote) {
      return res.status(404).json({ message: 'Quote not found' });
    }

    // Check if user already liked this quote
    const existingLike = await Like.findOne({
      user: req.user._id,
      quote: quoteId
    });

    if (existingLike) {
      return res.status(400).json({ message: 'You have already liked this quote' });
    }

    // Create like
    const like = new Like({
      user: req.user._id,
      quote: quoteId
    });

    await like.save();

    // Update quote likes count
    await Quote.findByIdAndUpdate(quoteId, {
      $inc: { likesCount: 1 }
    });

    res.status(201).json({ message: 'Quote liked successfully', likesCount: quote.likesCount + 1, isLiked: true });
  } catch (error) {
    console.error('Like quote error:', error);
    res.status(500).json({ message: 'Server error while liking quote' });
  }
};

// Unlike a quote
const unlikeQuote = async (req, res) => {
  try {
    const { quoteId } = req.params;

    // Find and delete the like
    const like = await Like.findOneAndDelete({
      user: req.user._id,
      quote: quoteId
    });

    if (!like) {
      return res.status(400).json({ message: 'You have not liked this quote' });
    }

    // Update quote likes count
    const updatedQuote = await Quote.findByIdAndUpdate(quoteId, {
      $inc: { likesCount: -1 }
    }, { new: true });

    res.json({ message: 'Quote unliked successfully', likesCount: updatedQuote.likesCount, isLiked: false });
  } catch (error) {
    console.error('Unlike quote error:', error);
    res.status(500).json({ message: 'Server error while unliking quote' });
  }
};

// Get like status for a quote
const getLikeStatus = async (req, res) => {
  try {
    const { quoteId } = req.params;

    const like = await Like.findOne({
      user: req.user._id,
      quote: quoteId
    });

    const isLiked = !!like;

    res.json({ isLiked });
  } catch (error) {
    console.error('Get like status error:', error);
    res.status(500).json({ message: 'Server error while checking like status' });
  }
};

// Get all likes for a quote
const getQuoteLikes = async (req, res) => {
  try {
    const { quoteId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const likes = await Like.find({ quote: quoteId })
      .populate({
        path: 'user',
        select: 'username avatar'
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Like.countDocuments({ quote: quoteId });

    res.json({
      likes,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get quote likes error:', error);
    res.status(500).json({ message: 'Server error while fetching likes' });
  }
};

export {
  likeQuote,
  unlikeQuote,
  getLikeStatus,
  getQuoteLikes
};