const express = require('express');
const { body, validationResult } = require('express-validator');
const Flag = require('../models/flag');
const Order = require('../models/Order');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(protect);

// @desc    Create a flag
// @route   POST /api/flags
// @access  Private (Buyers and Sellers)
router.post('/', [
  body('orderId').notEmpty().withMessage('Order ID is required')
    .isMongoId().withMessage('Invalid order ID'),
  body('flaggedUserId').notEmpty().withMessage('Flagged user ID is required')
    .isMongoId().withMessage('Invalid user ID'),
  body('reason').notEmpty().withMessage('Reason is required')
    .isLength({ min: 10, max: 500 }).withMessage('Reason must be between 10 and 500 characters')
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

    const { orderId, flaggedUserId, reason } = req.body;
    const currentUserId = req.user._id;

    // Fetch the order with populated data
    const order = await Order.findById(orderId)
      .populate('buyer', 'role')
      .populate('items.seller', 'role');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Get the flagged user
    const flaggedUser = await User.findById(flaggedUserId);
    if (!flaggedUser) {
      return res.status(404).json({
        success: false,
        message: 'Flagged user not found'
      });
    }

    // Determine the role of the current user in this order
    console.log('Current User ID:', currentUserId.toString());
    console.log('Order buyer ID:', order.buyer.toString());
    const isBuyer = order.buyer._id.toString() === currentUserId.toString();
    const isSeller = order.items.some(
      item => item.seller._id.toString() === currentUserId.toString()
    );

    if (!isBuyer && !isSeller) {
      return res.status(403).json({
        success: false,
        message: 'You are not part of this order'
      });
    }

    // BUYER FLAGGING RULES
    if (isBuyer && req.user.role === 'user') {
      // Buyer can only flag sellers
      if (flaggedUser.role !== 'seller') {
        return res.status(400).json({
          success: false,
          message: 'Buyers can only flag sellers'
        });
      }

      // Check if the flagged seller is part of this order
      const sellerInOrder = order.items.some(
        item => item.seller._id.toString() === flaggedUserId.toString()
      );

      if (!sellerInOrder) {
        return res.status(400).json({
          success: false,
          message: 'The seller you are trying to flag is not part of this order'
        });
      }

      // Order status must not be pending
      if (order.status === 'pending') {
        return res.status(400).json({
          success: false,
          message: 'You cannot flag a seller while the order is still pending'
        });
      }

      // Check if buyer already flagged this seller for this order
      const existingFlag = await Flag.findOne({
        flaggedUser: flaggedUserId,
        flaggedBy: currentUserId,
        order: orderId
      });

      if (existingFlag) {
        return res.status(400).json({
          success: false,
          message: 'You have already flagged this seller for this order'
        });
      }

      // Create the flag
      const flag = await Flag.create({
        flaggedUser: flaggedUserId,
        flaggedBy: currentUserId,
        order: orderId,
        role: 'seller',
        reason
      });

      return res.status(201).json({
        success: true,
        message: 'Seller flagged successfully',
        data: flag
      });
    }

    // SELLER FLAGGING RULES
    if (isSeller && req.user.role === 'seller') {
      // Seller can only flag buyers
      if (flaggedUser.role !== 'user') {
        return res.status(400).json({
          success: false,
          message: 'Sellers can only flag buyers'
        });
      }

      // Check if the flagged user is the buyer of this order
      if (order.buyer._id.toString() !== flaggedUserId.toString()) {
        return res.status(400).json({
          success: false,
          message: 'The buyer you are trying to flag is not part of this order'
        });
      }

      // Order status must be: shipped, delivered, or cancelled
      const allowedStatuses = ['shipped', 'delivered', 'cancelled'];
      if (!allowedStatuses.includes(order.status)) {
        return res.status(400).json({
          success: false,
          message: `You can only flag a buyer when the order status is: ${allowedStatuses.join(', ')}. Current status: ${order.status}`
        });
      }

      // Check if seller already flagged this buyer for this order
      const existingFlag = await Flag.findOne({
        flaggedUser: flaggedUserId,
        flaggedBy: currentUserId,
        order: orderId
      });

      if (existingFlag) {
        return res.status(400).json({
          success: false,
          message: 'You have already flagged this buyer for this order'
        });
      }

      // Create the flag
      const flag = await Flag.create({
        flaggedUser: flaggedUserId,
        flaggedBy: currentUserId,
        order: orderId,
        role: 'user',
        reason
      });

      return res.status(201).json({
        success: true,
        message: 'Buyer flagged successfully',
        data: flag
      });
    }

    // If neither buyer nor seller validation passed
    return res.status(403).json({
      success: false,
      message: 'Invalid flagging operation'
    });

  } catch (error) {
    console.error('Error creating flag:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating flag'
    });
  }
});

// @desc    Get flags created by current user
// @route   GET /api/flags/my-flags
// @access  Private
router.get('/my-flags', async (req, res) => {
  try {
    const flags = await Flag.find({ flaggedBy: req.user._id })
      .populate('flaggedUser', 'name email role')
      .populate('order', 'orderNumber status')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: flags.length,
      data: flags
    });
  } catch (error) {
    console.error('Error fetching user flags:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching flags'
    });
  }
});

// @desc    Get flags received by current user
// @route   GET /api/flags/received
// @access  Private
router.get('/received', async (req, res) => {
  try {
    const flags = await Flag.find({ flaggedUser: req.user._id })
      .populate('flaggedBy', 'name email role')
      .populate('order', 'orderNumber status')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: flags.length,
      data: flags
    });
  } catch (error) {
    console.error('Error fetching received flags:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching flags'
    });
  }
});

// @desc    Get flags for a specific order
// @route   GET /api/flags/order/:orderId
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

    const isBuyer = order.buyer.toString() === req.user._id.toString();
    const isSeller = order.items.some(
      item => item.seller.toString() === req.user._id.toString()
    );

    if (!isBuyer && !isSeller) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view flags for this order'
      });
    }

    const flags = await Flag.find({ order: orderId })
      .populate('flaggedUser', 'name email role')
      .populate('flaggedBy', 'name email role')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: flags.length,
      data: flags
    });
  } catch (error) {
    console.error('Error fetching order flags:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching flags'
    });
  }
});

// @desc    Get flag count for a specific user
// @route   GET /api/flags/user/:userId/count
// @access  Private
router.get('/user/:userId/count', async (req, res) => {
  try {
    const { userId } = req.params;

    const count = await Flag.countDocuments({ flaggedUser: userId });

    res.json({
      success: true,
      count
    });
  } catch (error) {
    console.error('Error fetching user flag count:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching flag count'
    });
  }
});

module.exports = router;
