import Quote from '../models/Quote.js';
import Like from '../models/Like.js';
import Comment from '../models/Comment.js';
import { logger, performanceLogger } from '../utils/logger.js';
import { NotFoundError, ConflictError, DatabaseError, ValidationError } from '../utils/errors.js';
import cacheService from './cacheService.js';

export class QuoteService {
  // Create quote with business logic
  async createQuote(quoteData, userId) {
    const startTime = Date.now();
    
    try {
      // Validate business rules
      await this.validateQuoteData(quoteData, userId);
      
      // Create quote
      const quote = new Quote({
        ...quoteData,
        author: userId
      });
      
      await quote.save();
      
      // Invalidate user quotes cache
      await cacheService.deletePattern(`user:${userId}:quotes:*`);
      
      // Log performance
      const duration = Date.now() - startTime;
      performanceLogger.logSlowQuery({ getQuery: () => 'createQuote' }, duration);
      
      logger.info('Quote created successfully', {
        quoteId: quote._id,
        userId,
        textLength: quoteData.text.length
      });
      
      return quote;
    } catch (error) {
      logger.error('Error creating quote', { error: error.message, userId });
      throw error;
    }
  }
  
  // Get quote with caching
  async getQuoteById(quoteId, userId = null) {
    const cacheKey = `quote:${quoteId}`;
    
    try {
      // Try cache first
      const cached = await cacheService.get(cacheKey);
      if (cached) {
        logger.debug('Quote retrieved from cache', { quoteId });
        return cached;
      }
      
      // Get from database
      const quote = await Quote.findById(quoteId)
        .populate('author', 'username avatar bio')
        .lean();
      
      if (!quote) {
        throw new NotFoundError('Quote');
      }
      
      // Add user-specific data if authenticated
      if (userId) {
        const [isLiked, isBookmarked] = await Promise.all([
          this.isUserLikedQuote(quoteId, userId),
          this.isUserBookmarkedQuote(quoteId, userId)
        ]);
        
        quote.userInteraction = { isLiked, isBookmarked };
      }
      
      // Cache for 1 hour
      await cacheService.set(cacheKey, quote, 3600);
      
      return quote;
    } catch (error) {
      logger.error('Error getting quote', { error: error.message, quoteId, userId });
      throw error;
    }
  }
  
  // Get quotes with advanced filtering and caching
  async getQuotes(options = {}) {
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      search,
      tags,
      author,
      userId
    } = options;
    
    const cacheKey = `quotes:${JSON.stringify(options)}`;
    
    try {
      // Try cache first (only for non-user-specific queries)
      if (!userId) {
        const cached = await cacheService.get(cacheKey);
        if (cached) {
          logger.debug('Quotes retrieved from cache', { options });
          return cached;
        }
      }
      
      // Build query
      const query = this.buildQuoteQuery(search, tags, author);
      
      // Add pagination and sorting
      const skip = (page - 1) * limit;
      const sortOptions = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };
      
      // Execute query
      const [quotes, total] = await Promise.all([
        Quote.find(query)
          .populate('author', 'username avatar')
          .sort(sortOptions)
          .skip(skip)
          .limit(limit)
          .lean(),
        Quote.countDocuments(query)
      ]);
      
      // Add user-specific interactions if authenticated
      if (userId && quotes.length > 0) {
        await this.addUserInteractions(quotes, userId);
      }
      
      const result = {
        quotes,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
          hasNext: page < Math.ceil(total / limit),
          hasPrev: page > 1
        }
      };
      
      // Cache non-user-specific queries
      if (!userId) {
        await cacheService.set(cacheKey, result, 300); // 5 minutes
      }
      
      return result;
    } catch (error) {
      logger.error('Error getting quotes', { error: error.message, options });
      throw error;
    }
  }
  
  // Update quote with authorization
  async updateQuote(quoteId, updateData, userId) {
    try {
      const quote = await Quote.findById(quoteId);
      
      if (!quote) {
        throw new NotFoundError('Quote');
      }
      
      if (quote.author.toString() !== userId) {
        throw new ValidationError('You can only update your own quotes');
      }
      
      // Validate update data
      await this.validateQuoteData(updateData, userId, true);
      
      // Update quote
      Object.assign(quote, updateData);
      await quote.save();
      
      // Invalidate caches
      await cacheService.deletePattern(`quote:${quoteId}`);
      await cacheService.deletePattern(`user:${userId}:quotes:*`);
      
      logger.info('Quote updated successfully', {
        quoteId,
        userId,
        updatedFields: Object.keys(updateData)
      });
      
      return quote;
    } catch (error) {
      logger.error('Error updating quote', { error: error.message, quoteId, userId });
      throw error;
    }
  }
  
  // Delete quote with authorization and cleanup
  async deleteQuote(quoteId, userId) {
    try {
      const quote = await Quote.findById(quoteId);
      
      if (!quote) {
        throw new NotFoundError('Quote');
      }
      
      if (quote.author.toString() !== userId) {
        throw new ValidationError('You can only delete your own quotes');
      }
      
      // Delete related data
      await Promise.all([
        Like.deleteMany({ quote: quoteId }),
        Comment.deleteMany({ quote: quoteId }),
        // Remove from all user bookmarks
        this.removeQuoteFromBookmarks(quoteId)
      ]);
      
      // Delete quote
      await Quote.findByIdAndDelete(quoteId);
      
      // Invalidate caches
      await cacheService.deletePattern(`quote:${quoteId}`);
      await cacheService.deletePattern(`user:${userId}:quotes:*`);
      await cacheService.deletePattern('quotes:*');
      
      logger.info('Quote deleted successfully', { quoteId, userId });
      
      return true;
    } catch (error) {
      logger.error('Error deleting quote', { error: error.message, quoteId, userId });
      throw error;
    }
  }
  
  // Helper methods
  async validateQuoteData(data, userId, isUpdate = false) {
    if (!isUpdate && !data.text) {
      throw new ValidationError('Quote text is required');
    }
    
    if (data.text && data.text.length > 1000) {
      throw new ValidationError('Quote text cannot exceed 1000 characters');
    }
    
    if (data.tags && data.tags.length > 5) {
      throw new ValidationError('Maximum 5 tags allowed');
    }
    
    // Check for duplicate content (only for new quotes)
    if (!isUpdate && data.text) {
      const existingQuote = await Quote.findOne({
        text: data.text.trim(),
        author: userId
      });
      
      if (existingQuote) {
        throw new ConflictError('You have already posted this quote');
      }
    }
  }
  
  buildQuoteQuery(search, tags, author) {
    const query = {};
    
    if (search) {
      query.$text = { $search: search };
    }
    
    if (tags && tags.length > 0) {
      query.tags = { $in: tags };
    }
    
    if (author) {
      query.author = author;
    }
    
    return query;
  }
  
  async addUserInteractions(quotes, userId) {
    const quoteIds = quotes.map(q => q._id);
    
    const [likes, bookmarks] = await Promise.all([
      Like.find({ user: userId, quote: { $in: quoteIds } }).select('quote'),
      // Assuming you have a Bookmark model
      // Bookmark.find({ user: userId, quote: { $in: quoteIds } }).select('quote')
    ]);
    
    const likedQuoteIds = new Set(likes.map(l => l.quote.toString()));
    // const bookmarkedQuoteIds = new Set(bookmarks.map(b => b.quote.toString()));
    
    quotes.forEach(quote => {
      quote.userInteraction = {
        isLiked: likedQuoteIds.has(quote._id.toString()),
        isBookmarked: false // Add bookmark logic when Bookmark model is ready
      };
    });
  }
  
  async isUserLikedQuote(quoteId, userId) {
    const like = await Like.findOne({ user: userId, quote: quoteId });
    return !!like;
  }
  
  async isUserBookmarkedQuote(quoteId, userId) {
    // Implement when Bookmark model is ready
    return false;
  }
  
  async removeQuoteFromBookmarks(quoteId) {
    // Implement when Bookmark model is ready
    // await Bookmark.deleteMany({ quote: quoteId });
  }
}

export default new QuoteService();
