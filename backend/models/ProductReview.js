const mongoose = require('mongoose');

const productReviewSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  title: {
    type: String,
    required: [true, 'Review title is required'],
    trim: true,
    maxlength: [100, 'Review title cannot exceed 100 characters']
  },
  comment: {
    type: String,
    required: [true, 'Review comment is required'],
    trim: true,
    minlength: [10, 'Review comment must be at least 10 characters'],
    maxlength: [1000, 'Review comment cannot exceed 1000 characters']
  },
  isVerifiedPurchase: {
    type: Boolean,
    default: false
  },
  helpfulVotes: {
    type: Number,
    default: 0
  },
  reportedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  isVisible: {
    type: Boolean,
    default: true
  },
  moderationStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'approved'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index to ensure one review per user per product
productReviewSchema.index({ product: 1, user: 1 }, { unique: true });

// Index for efficient queries
productReviewSchema.index({ product: 1, isVisible: 1, moderationStatus: 1 });
productReviewSchema.index({ user: 1 });

productReviewSchema.index({ createdAt: -1 });

// Update timestamp on save
productReviewSchema.pre('findOneAndUpdate', function(next) {
  this.set({ updatedAt: Date.now() });
  next();
});

// Static method to get review count for a product
productReviewSchema.statics.getReviewStats = async function(productId) {
  const totalReviews = await this.countDocuments({
    product: productId,
    isVisible: true,
    moderationStatus: 'approved'
  });
  
  return {
    totalReviews
  };
};

// Instance method to check if user can edit review
productReviewSchema.methods.canEdit = function(userId) {
  return this.user.toString() === userId.toString();
};

module.exports = mongoose.model('ProductReview', productReviewSchema);