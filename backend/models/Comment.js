import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
  text: {
    type: String,
    required: [true, 'Comment text is required'],
    trim: true,
    maxlength: [500, 'Comment cannot exceed 500 characters']
  },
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

// Populate user when fetching comments
commentSchema.pre(/^find/, function(next) {
  this.populate({
    path: 'user',
    select: 'username avatar'
  });
  next();
});

export default mongoose.model('Comment', commentSchema);
