const express = require('express');
const { body, validationResult } = require('express-validator');
const Comment = require('../models/Comment');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');
const aiService = require('../services/aiService');

const router = express.Router();

// @desc    Get comments for an order
// @route   GET /api/comments/order/:orderId
// @access  Private (Order participants only)
router.get('/order/:orderId', protect, async (req, res) => {
  try {
    const { orderId } = req.params;

    // First verify user has access to this order
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if user is buyer or seller of this order
    const isBuyer = order.buyer.toString() === req.user._id.toString();
    const isSeller = order.items.some(item => item.seller.toString() === req.user._id.toString());
    
    if (!isBuyer && !isSeller) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view comments on your own orders.'
      });
    }

    const comments = await Comment.find({ 
      order: orderId, 
      isVisible: true 
    })
    .populate('author', 'name role')
    .sort({ createdAt: 1 });

    res.json({
      success: true,
      count: comments.length,
      data: comments
    });

  } catch (error) {
    console.error('Error fetching comments:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching comments'
    });
  }
});

// @desc    Add a comment to an order
// @route   POST /api/comments/order/:orderId
// @access  Private (Order participants only)
router.post('/order/:orderId', [
  protect,
  body('content')
    .notEmpty()
    .withMessage('Comment content is required')
    .isLength({ min: 1, max: 1000 })
    .withMessage('Comment must be between 1 and 1000 characters')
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

    const { orderId } = req.params;
    const { content } = req.body;

    // Verify order exists and user has access
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if user is buyer or seller of this order
    const isBuyer = order.buyer.toString() === req.user._id.toString();
    const isSeller = order.items.some(item => item.seller.toString() === req.user._id.toString());
    
    if (!isBuyer && !isSeller) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only comment on your own orders.'
      });
    }

    // Determine comment type based on user role in this order
    const commentType = isBuyer ? 'buyer_comment' : 'seller_response';

    // Create the comment
    const comment = await Comment.create({
      order: orderId,
      author: req.user._id,
      content,
      type: commentType
    });

    // Populate author info for response
    await comment.populate('author', 'name role');

    res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      data: comment
    });

  } catch (error) {
    console.error('Error adding comment:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding comment'
    });
  }
});

// @desc    Update a comment
// @route   PUT /api/comments/:commentId
// @access  Private (Comment author only)
router.put('/:commentId', [
  protect,
  body('content')
    .notEmpty()
    .withMessage('Comment content is required')
    .isLength({ min: 1, max: 1000 })
    .withMessage('Comment must be between 1 and 1000 characters')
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

    const { commentId } = req.params;
    const { content } = req.body;

    // Find comment and verify ownership
    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only edit your own comments.'
      });
    }

    // Update comment
    comment.content = content;
    await comment.save();

    // Populate author info for response
    await comment.populate('author', 'name role');

    res.json({
      success: true,
      message: 'Comment updated successfully',
      data: comment
    });

  } catch (error) {
    console.error('Error updating comment:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating comment'
    });
  }
});

// @desc    Delete a comment
// @route   DELETE /api/comments/:commentId
// @access  Private (Comment author only)
router.delete('/:commentId', protect, async (req, res) => {
  try {
    const { commentId } = req.params;

    // Find comment and verify ownership
    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only delete your own comments.'
      });
    }

    // Soft delete by setting visibility to false
    comment.isVisible = false;
    await comment.save();

    res.json({
      success: true,
      message: 'Comment deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting comment:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting comment'
    });
  }
});

// @desc    Get AI summary of product comments
// @route   GET /api/comments/product/:productId/summary
// @access  Public (anyone can view product comment summaries)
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

    // Find all orders containing this product
    const orders = await Order.find({
      'items.product': productId,
      status: { $in: ['delivered', 'completed'] } // Only completed orders
    });

    if (orders.length === 0) {
      return res.json({
        success: true,
        data: {
          summary: "No customer feedback available yet for this product.",
          sentiment: "neutral",
          positivePoints: [],
          concerns: [],
          recommendation: "Be the first to share your experience with this product!",
          totalComments: 0
        }
      });
    }

    // Get all order IDs
    const orderIds = orders.map(order => order._id);

    // Find all comments for these orders
    const comments = await Comment.find({
      order: { $in: orderIds },
      isVisible: true,
      type: { $in: ['buyer_comment', 'seller_response'] }
    }).populate('author', 'name role');

    // Generate AI summary
    const aiSummary = await aiService.generateCommentSummary(comments, product.name);

    res.json({
      success: true,
      data: aiSummary
    });

  } catch (error) {
    console.error('Error generating comment summary:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while generating comment summary'
    });
  }
});

module.exports = router;