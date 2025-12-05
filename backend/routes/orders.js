const express = require('express');
const { body, validationResult } = require('express-validator');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @desc    Create a new order
// @route   POST /api/orders
// @access  Private (Buyer)
router.post('/', protect, [
  body('items').isArray({ min: 1 }).withMessage('Order must contain at least one item'),
  body('deliveryAddress').isObject().withMessage('Delivery address is required'),
  body('deliveryAddress.fullName').notEmpty().withMessage('Full name is required'),
  body('deliveryAddress.phone').notEmpty().withMessage('Phone is required'),
  body('deliveryAddress.governorate').notEmpty().withMessage('Governorate is required'),
  body('deliveryAddress.city').notEmpty().withMessage('City is required'),
  body('deliveryAddress.street').notEmpty().withMessage('Street is required'),
  body('paymentMethod').isIn(['cash', 'card']).withMessage('Invalid payment method'),
  body('subtotal').isFloat({ min: 0 }).withMessage('Subtotal must be a positive number'),
  body('shippingCost').isFloat({ min: 0 }).withMessage('Shipping cost must be a positive number'),
  body('taxAmount').isFloat({ min: 0 }).withMessage('Tax amount must be a positive number'),
  body('totalAmount').isFloat({ min: 0 }).withMessage('Total amount must be a positive number')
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

    const {
      items,
      deliveryAddress,
      paymentMethod,
      subtotal,
      shippingCost,
      taxAmount,
      totalAmount,
      notes
    } = req.body;

    // Validate and prepare order items
    const orderItems = [];
    let calculatedSubtotal = 0;

    for (const item of items) {
      const product = await Product.findById(item.productId).populate('seller', 'name email');
      
      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product not found: ${item.productId}`
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for product: ${product.name}`
        });
      }

      const itemSubtotal = product.price * item.quantity;
      calculatedSubtotal += itemSubtotal;

      orderItems.push({
        product: product._id,
        productName: product.title,
        seller: product.seller._id,
        quantity: item.quantity,
        price: product.price,
        subtotal: itemSubtotal
      });

      console.log(`Added order item:`, {
        product: product._id,
        productName: product.title,
        seller: product.seller._id,
        quantity: item.quantity,
        price: product.price,
        subtotal: itemSubtotal
      });

      // Reduce product stock using updateOne to avoid population issues
      await Product.updateOne(
        { _id: product._id },
        { $inc: { stock: -item.quantity } }
      );
    }

    console.log('=== Final orderItems array ===');
    console.log(JSON.stringify(orderItems, null, 2));

    // Validate amounts (simple validation)
    if (Math.abs(calculatedSubtotal - subtotal) > 0.01) {
      return res.status(400).json({
        success: false,
        message: 'Subtotal mismatch'
      });
    }

    console.log('Creating order with data:', {
      buyer: req.user._id,
      itemsCount: orderItems.length,
      deliveryAddress,
      paymentMethod,
      subtotal,
      shippingCost,
      taxAmount,
      totalAmount
    });

    // Create order using new + save to ensure pre-save hook runs
    const order = new Order({
      buyer: req.user._id,
      items: orderItems,
      deliveryAddress,
      paymentMethod,
      subtotal,
      shippingCost,
      taxAmount,
      totalAmount,
      notes: notes || '',
      paymentStatus: paymentMethod === 'cash' ? 'pending' : 'pending'
    });

    await order.save();

    console.log('Order created successfully:', order._id, 'orderNumber:', order.orderNumber);


    // Populate order details
    await order.populate([
      { path: 'buyer', select: 'name email' },
      { path: 'items.product', select: 'name description' },
      { path: 'items.seller', select: 'name email' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: order
    });

  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get buyer's orders
// @route   GET /api/orders/buyer
// @access  Private (Buyer)
router.get('/buyer', protect, async (req, res) => {
  try {
    const orders = await Order.find({ buyer: req.user._id })
      .populate('items.product', 'name description')
      .populate('items.seller', 'name email')
      .sort('-createdAt');

    res.json({
      success: true,
      data: orders
    });

  } catch (error) {
    console.error('Get buyer orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get seller's orders
// @route   GET /api/orders/seller
// @access  Private (Seller)
router.get('/seller', protect, async (req, res) => {
  try {
    // Find all orders that contain items from this seller
    const orders = await Order.find({ 'items.seller': req.user._id })
      .populate('buyer', 'name email')
      .populate('items.product', 'name description')
      .sort('-createdAt');

    // Filter items to only show seller's products
    const sellerOrders = orders.map(order => {
      const sellerItems = order.items.filter(item => 
        item.seller.toString() === req.user._id.toString()
      );

      return {
        _id: order._id,
        orderNumber: order.orderNumber,
        buyer: order.buyer,
        items: sellerItems,
        deliveryAddress: order.deliveryAddress,
        paymentMethod: order.paymentMethod,
        subtotal: order.subtotal,
        shippingCost: order.shippingCost,
        taxAmount: order.taxAmount,
        totalAmount: order.totalAmount,
        status: order.status,
        paymentStatus: order.paymentStatus,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt
      };
    });

    res.json({
      success: true,
      data: sellerOrders
    });

  } catch (error) {
    console.error('Get seller orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('buyer', 'name email')
      .populate('items.product', 'name description')
      .populate('items.seller', 'name email');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if user is authorized to view this order
    const isBuyer = order.buyer._id.toString() === req.user._id.toString();
    const isSeller = order.items.some(item => 
      item.seller._id.toString() === req.user._id.toString()
    );

    if (!isBuyer && !isSeller) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this order'
      });
    }

    res.json({
      success: true,
      data: order
    });

  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Update order status
// @route   PATCH /api/orders/:id/status
// @access  Private (Seller or Admin)
router.patch('/:id/status', protect, [
  body('status').isIn(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'])
    .withMessage('Invalid status'),
  body('note').optional().isString()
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

    const { status, note } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if user is a seller for this order
    const isSeller = order.items.some(item => 
      item.seller.toString() === req.user._id.toString()
    );

    if (!isSeller && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this order'
      });
    }

    // Update status
    order.status = status;
    order.statusHistory.push({
      status,
      timestamp: new Date(),
      note: note || ''
    });

    await order.save();

    await order.populate([
      { path: 'buyer', select: 'name email' },
      { path: 'items.product', select: 'name description' },
      { path: 'items.seller', select: 'name email' }
    ]);

    res.json({
      success: true,
      message: 'Order status updated successfully',
      data: order
    });

  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Cancel order
// @route   PATCH /api/orders/:id/cancel
// @access  Private (Buyer)
router.patch('/:id/cancel', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if user is the buyer
    if (order.buyer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this order'
      });
    }

    // Can only cancel if order is pending or confirmed
    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: 'Order cannot be cancelled at this stage'
      });
    }

    // Restore product stock using updateOne to avoid population issues
    for (const item of order.items) {
      await Product.updateOne(
        { _id: item.product },
        { $inc: { stock: item.quantity } }
      );
    }

    // Update order status
    order.status = 'cancelled';
    order.statusHistory.push({
      status: 'cancelled',
      timestamp: new Date(),
      note: 'Cancelled by buyer'
    });

    await order.save();

    res.json({
      success: true,
      message: 'Order cancelled successfully',
      data: order
    });

  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
