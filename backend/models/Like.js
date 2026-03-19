import mongoose from 'mongoose';

const likeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  quote: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quote',
    required: true
  }
}, {
  timestamps: true
});

// Ensure a user can only like a quote once
likeSchema.index({ user: 1, quote: 1 }, { unique: true });

export default mongoose.model('Like', likeSchema);
