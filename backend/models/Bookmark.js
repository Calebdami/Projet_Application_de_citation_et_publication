import mongoose from 'mongoose';

const bookmarkSchema = new mongoose.Schema({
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

// Ensure a user can only bookmark a quote once
bookmarkSchema.index({ user: 1, quote: 1 }, { unique: true });

export default mongoose.model('Bookmark', bookmarkSchema);
