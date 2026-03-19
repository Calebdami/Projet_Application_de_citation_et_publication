import express from 'express'   
import { body } from 'express-validator';
import auth from '../middleware/auth.js';
import {
  addComment,
  getComments,
  updateComment,
  deleteComment,
  getMyComments
} from '../controllers/commentController.js';

const router = express.Router();

// Validation rules
const addCommentValidation = [
  body('text')
    .notEmpty()
    .withMessage('Comment text is required')
    .isLength({ max: 500 })
    .withMessage('Comment cannot exceed 500 characters')
];

const updateCommentValidation = [
  body('text')
    .notEmpty()
    .withMessage('Comment text is required')
    .isLength({ max: 500 })
    .withMessage('Comment cannot exceed 500 characters')
];

// Routes
router.post('/quote/:quoteId', auth, addCommentValidation, addComment);
router.get('/quote/:quoteId', getComments);
router.put('/:commentId', auth, updateCommentValidation, updateComment);
router.delete('/:commentId', auth, deleteComment);
router.get('/my', auth, getMyComments);

export default router;
