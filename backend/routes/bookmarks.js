import express from 'express';
import auth from '../middleware/auth.js';
import {
  addBookmark,
  removeBookmark,
  getBookmarkStatus,
  getMyBookmarks,
  getBookmarkedQuotes
} from '../controllers/bookmarkController.js';

const router = express.Router();

// Routes
router.post('/quote/:quoteId', auth, addBookmark);
router.delete('/quote/:quoteId', auth, removeBookmark);
router.get('/quote/:quoteId/status', auth, getBookmarkStatus);
router.get('/my', auth, getMyBookmarks);
router.get('/my/quotes', auth, getBookmarkedQuotes);

export default router;
