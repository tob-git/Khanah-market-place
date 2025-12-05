const express = require('express');
const { body, validationResult } = require('express-validator');
const Rating = require('../models/Rating');
const Order = require('../models/Order');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(protect);

// @desc    Create or update a rating for an order item
// @route   POST /api/ratings
// @access  Private (Buyers only)
router.post('/', [
  body('orderId').notEmpty().withMessage('Order ID is required')
    .isMongoId().withMessage('Invalid order ID'),
  body('productId').notEmpty().withMessage('Product ID is required')
    .isMongoId().withMessage('Invalid product ID'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5')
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

    const { orderId, productId, rating } = req.body;
    const buyerId = req.user._id;

    // Fetch the order
    const order = await Order.findById(orderId)
      .populate('buyer', 'role')
      .populate('items.product', 'name')
      .populate('items.seller', 'role');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if user is the buyer
    if (order.buyer._id.toString() !== buyerId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the buyer can rate this order'
      });
    }

    // Check if order is delivered
    if (order.status !== 'delivered') {
      return res.status(400).json({
        success: false,
        message: 'You can only rate orders that have been delivered'
      });
    }

    // Find the order item for the specified product
    const orderItem = order.items.find(item => item.product._id.toString() === productId);
    if (!orderItem) {
      return res.status(400).json({
        success: false,
        message: 'Product not found in this order'
      });
    }

    const sellerId = orderItem.seller._id;

    // Create or update rating
    const existingRating = await Rating.findOne({ order: orderId, product: productId, buyer: buyerId });

    let savedRating;
    let isUpdate = false;
    
    if (existingRating) {
      // Update existing rating
      isUpdate = true;
      existingRating.rating = rating;
      savedRating = await existingRating.save();
    } else {
      // Create new rating
      savedRating = await Rating.create({
        order: orderId,
        product: productId,
        buyer: buyerId,
        seller: sellerId,
        rating
      });
    }

    res.status(isUpdate ? 200 : 201).json({
      success: true,
      message: isUpdate ? 'Rating updated successfully' : 'Rating submitted successfully',
      data: savedRating
    });

  } catch (error) {
    console.error('Error creating/updating rating:', error);
    console.error('Error details:', { code: error.code, name: error.name, message: error.message });
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Duplicate rating detected. Please refresh and try again.'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while submitting rating'
    });
  }
});

// @desc    Get ratings for a specific order
// @route   GET /api/ratings/order/:orderId
// @access  Private
router.get('/order/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;

    // Verify the order exists and user is part of it
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if user has access to this order
    const orderBuyerId = order.buyer ? order.buyer.toString() : null;
    const isBuyer = orderBuyerId === req.user._id.toString();
    const isSeller = order.items && order.items.some(
      item => item.seller && item.seller.toString() === req.user._id.toString()
    );

    if (!isBuyer && !isSeller) {
      console.log('Authorization failed for ratings:', {
        orderId,
        userId: req.user._id.toString(),
        orderBuyer: orderBuyerId,
        userRole: req.user.role,
        isBuyer,
        isSeller
      });
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view ratings for this order'
      });
    }

    const ratings = await Rating.find({ order: orderId })
      .populate('buyer', 'name')
      .populate('seller', 'name')
      .populate('product', 'name')
      .sort({ createdAt: -1 });

    // Calculate average rating
    const averageRating = ratings.length > 0
      ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
      : 0;

    res.json({
      success: true,
      count: ratings.length,
      averageRating: Math.round(averageRating * 10) / 10, // Round to 1 decimal
      data: ratings
    });
  } catch (error) {
    console.error('Error fetching order ratings:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching ratings'
    });
  }
});

// @desc    Get average rating for a seller
// @route   GET /api/ratings/seller/:sellerId/average
// @access  Public
router.get('/seller/:sellerId/average', async (req, res) => {
  try {
    const { sellerId } = req.params;

    const ratings = await Rating.find({ seller: sellerId });

    if (ratings.length === 0) {
      return res.json({
        success: true,
        averageRating: 0,
        totalRatings: 0
      });
    }

    const averageRating = ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;

    res.json({
      success: true,
      averageRating: Math.round(averageRating * 10) / 10,
      totalRatings: ratings.length
    });
  } catch (error) {
    console.error('Error fetching seller average rating:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching seller rating'
    });
  }
});

// @desc    Get average rating for a product
// @route   GET /api/ratings/product/:productId/average
// @access  Public
router.get('/product/:productId/average', async (req, res) => {
  try {
    const { productId } = req.params;

    const ratings = await Rating.find({ product: productId });

    if (ratings.length === 0) {
      return res.json({
        success: true,
        averageRating: 0,
        totalRatings: 0
      });
    }

    const averageRating = ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;

    res.json({
      success: true,
      averageRating: Math.round(averageRating * 10) / 10,
      totalRatings: ratings.length
    });
  } catch (error) {
    console.error('Error fetching product average rating:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching product rating'
    });
  }
});

module.exports = router;