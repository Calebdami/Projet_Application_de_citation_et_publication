import express from 'express';
import auth from '../middleware/auth.js';
import {
  likeQuote,
  unlikeQuote,
  getLikeStatus,
  getQuoteLikes
} from '../controllers/likeController.js';

const router = express.Router();

// Routes
router.post('/quote/:quoteId', auth, likeQuote);
router.delete('/quote/:quoteId', auth, unlikeQuote);
router.get('/quote/:quoteId/status', auth, getLikeStatus);
router.get('/quote/:quoteId', getQuoteLikes);

export default router;