const express = require('express');
const { body, validationResult } = require('express-validator');
const ProductReview = require('../models/ProductReview');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @desc    Get reviews for a product
// @route   GET /api/reviews/product/:productId
// @access  Public
router.get('/product/:productId', async (req, res) => {
  try {
    const { productId } = req.params;
    const { page = 1, limit = 10, sort = 'newest' } = req.query;

    // Verify product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Set sort options
    let sortOption = {};
    switch (sort) {
      case 'newest':
        sortOption = { createdAt: -1 };
        break;
      case 'oldest':
        sortOption = { createdAt: 1 };
        break;
      case 'highest':
        sortOption = { rating: -1 };
        break;
      case 'lowest':
        sortOption = { rating: 1 };
        break;
      case 'helpful':
        sortOption = { helpfulVotes: -1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }

    // Get reviews with pagination
    const reviews = await ProductReview.find({
      product: productId,
      isVisible: true,
      moderationStatus: 'approved'
    })
    .populate('user', 'name')
    .sort(sortOption)
    .limit(limit * 1)
    .skip((page - 1) * limit);

    // Get total count for pagination
    const totalReviews = await ProductReview.countDocuments({
      product: productId,
      isVisible: true,
      moderationStatus: 'approved'
    });

    // Get review stats
    const reviewStats = await ProductReview.getReviewStats(productId);

    res.json({
      success: true,
      data: {
        reviews,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalReviews / limit),
          totalReviews,
          hasNext: page < Math.ceil(totalReviews / limit),
          hasPrev: page > 1
        },
        stats: reviewStats
      }
    });

  } catch (error) {
    console.error('Error fetching product reviews:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching reviews'
    });
  }
});

// @desc    Add a review for a product
// @route   POST /api/reviews/product/:productId
// @access  Private
router.post('/product/:productId', [
  protect,

  body('title')
    .notEmpty()
    .withMessage('Review title is required')
    .isLength({ max: 100 })
    .withMessage('Title cannot exceed 100 characters')
    .trim(),
  body('comment')
    .notEmpty()
    .withMessage('Review comment is required')
    .isLength({ min: 10, max: 1000 })
    .withMessage('Comment must be between 10 and 1000 characters')
    .trim()
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { productId } = req.params;
    const { title, comment } = req.body;

    // Verify product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check if user already reviewed this product
    const existingReview = await ProductReview.findOne({
      product: productId,
      user: req.user._id
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this product'
      });
    }

    // Check if user has purchased this product (for verified purchase flag)
    const hasPurchased = await Order.exists({
      buyer: req.user._id,
      'items.product': productId,
      status: { $in: ['delivered', 'completed'] }
    });

    // Create the review
    const review = await ProductReview.create({
      product: productId,
      user: req.user._id,
      title,
      comment,
      isVerifiedPurchase: !!hasPurchased
    });

    // Populate user info for response
    await review.populate('user', 'name');

    res.status(201).json({
      success: true,
      message: 'Review added successfully',
      data: review
    });

  } catch (error) {
    console.error('Error adding review:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding review'
    });
  }
});

// @desc    Update a review
// @route   PUT /api/reviews/:reviewId
// @access  Private
router.put('/:reviewId', [
  protect,

  body('title')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Title cannot exceed 100 characters')
    .trim(),
  body('comment')
    .optional()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Comment must be between 10 and 1000 characters')
    .trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { reviewId } = req.params;
    const updates = req.body;

    // Find the review
    const review = await ProductReview.findById(reviewId);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    // Check if user owns this review
    if (!review.canEdit(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only edit your own reviews.'
      });
    }

    // Update the review
    const updatedReview = await ProductReview.findByIdAndUpdate(
      reviewId,
      { ...updates, updatedAt: Date.now() },
      { new: true, runValidators: true }
    ).populate('user', 'name');

    res.json({
      success: true,
      message: 'Review updated successfully',
      data: updatedReview
    });

  } catch (error) {
    console.error('Error updating review:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating review'
    });
  }
});

// @desc    Delete a review
// @route   DELETE /api/reviews/:reviewId
// @access  Private
router.delete('/:reviewId', protect, async (req, res) => {
  try {
    const { reviewId } = req.params;

    const review = await ProductReview.findById(reviewId);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    // Check if user owns this review or is admin
    if (!review.canEdit(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only delete your own reviews.'
      });
    }

    // Soft delete by setting invisible
    await ProductReview.findByIdAndUpdate(reviewId, { isVisible: false });

    res.json({
      success: true,
      message: 'Review deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting review:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting review'
    });
  }
});

// @desc    Get AI summary of product reviews
// @route   GET /api/reviews/product/:productId/summary
// @access  Public
router.get('/product/:productId/summary', async (req, res) => {
  try {
    const { productId } = req.params;

    // Get product details
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Get all reviews for this product
    const reviews = await ProductReview.find({
      product: productId,
      isVisible: true,
      moderationStatus: 'approved'
    }).populate('user', 'name');

    // Import AI service
    const aiService = require('../services/aiService');
    
    // Generate AI summary using the reviews
    const aiSummary = await aiService.generateReviewSummary(reviews, product.name);

    res.json({
      success: true,
      data: aiSummary
    });

  } catch (error) {
    console.error('Error generating review summary:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while generating review summary'
    });
  }
});

module.exports = router;