import express from 'express';
import { body, query } from 'express-validator';
import auth from '../middleware/auth.js';
import { createLimiter, searchLimiter } from '../middleware/rateLimiter.js';
import quoteController from '../controllers/quoteController.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Validation rules
const createQuoteValidation = [
  body('text')
    .isLength({ min: 1, max: 1000 })
    .withMessage('Quote text must be between 1 and 1000 characters'),
  body('tags')
    .optional()
    .custom((value) => {
      // If it's a string (likely from FormData), try to parse it
      if (typeof value === 'string') {
        try {
          const parsed = JSON.parse(value);
          if (!Array.isArray(parsed)) throw new Error();
          if (parsed.length > 5) throw new Error('Maximum 5 tags allowed');
          return true;
        } catch (e) {
          throw new Error('Tags must be an array or a valid JSON array string');
        }
      }
      // If it's already an array
      if (Array.isArray(value)) {
        if (value.length > 5) throw new Error('Maximum 5 tags allowed');
        return true;
      }
      return false;
    })
];

const searchValidation = [
  query('search')
    .optional()
    .trim()
    .isLength({ min: 0, max: 100 })
    .withMessage('Search query must be between 0 and 100 characters'),
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'likesCount'])
    .withMessage('Invalid sortBy parameter'),
  query('tags')
    .optional()
    .trim(),
  query('page')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50')
];

// Routes
router.get('/', searchValidation, searchLimiter, quoteController.getQuotes);
router.get('/my', auth, quoteController.getMyQuotes);
router.get('/:id', quoteController.getQuoteById);
router.post('/', upload.single('image'), auth, createLimiter, createQuoteValidation, quoteController.createQuote);
router.put('/:id', upload.single('image'), auth, createLimiter, createQuoteValidation, quoteController.updateQuote);
router.delete('/:id', auth, createLimiter, quoteController.deleteQuote);

export default router;