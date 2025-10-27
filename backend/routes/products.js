const express = require('express');
const { body, validationResult } = require('express-validator');
const Product = require('../models/Product');
const Category = require('../models/Category');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @desc    Create a new product
// @route   POST /api/products
// @access  Private (Sellers only)
router.post('/', [
  protect,
  body('title').notEmpty().withMessage('Product title is required')
    .isLength({ max: 100 }).withMessage('Title cannot exceed 100 characters'),
  body('description').notEmpty().withMessage('Product description is required')
    .isLength({ max: 1000 }).withMessage('Description cannot exceed 1000 characters'),
  body('price').isNumeric().withMessage('Price must be a valid number')
    .custom(value => value >= 0).withMessage('Price cannot be negative'),
  body('category').notEmpty().withMessage('Product category is required')
    .isMongoId().withMessage('Invalid category ID'),
  body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
  body('deliveryTime.min').isInt({ min: 1 }).withMessage('Minimum delivery time must be at least 1 day'),
  body('deliveryTime.max').isInt({ min: 1 }).withMessage('Maximum delivery time must be at least 1 day'),
], async (req, res) => {
  try {
    // Check if user is a seller
    if (req.user.role !== 'seller') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Only sellers can create products.'
      });
    }

    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { title, description, price, category, stock, deliveryTime, images, tags } = req.body;

    // Validate delivery time logic
    if (deliveryTime.max < deliveryTime.min) {
      return res.status(400).json({
        success: false,
        message: 'Maximum delivery time cannot be less than minimum delivery time'
      });
    }

    // Validate category exists and is active
    const categoryDoc = await Category.findById(category);
    if (!categoryDoc) {
      return res.status(400).json({
        success: false,
        message: 'Selected category does not exist'
      });
    }
    if (!categoryDoc.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Selected category is currently suspended'
      });
    }

    // Create product
    const product = await Product.create({
      title,
      description,
      price,
      category,
      stock,
      deliveryTime,
      seller: req.user._id,
      images: images || [],
      tags: tags || []
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: await product.populate('category', 'name')
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating product'
    });
  }
});

// @desc    Get all products by seller
// @route   GET /api/products/seller
// @access  Private (Sellers only)
router.get('/seller', protect, async (req, res) => {
  try {
    // Check if user is a seller
    if (req.user.role !== 'seller') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Only sellers can view their products.'
      });
    }

    const products = await Product.find({ seller: req.user._id })
      .populate('category', 'name')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: products.length,
      data: products
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching products'
    });
  }
});

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private (Sellers only)
router.put('/:id', [
  protect,
  body('title').optional().isLength({ max: 100 }).withMessage('Title cannot exceed 100 characters'),
  body('description').optional().isLength({ max: 1000 }).withMessage('Description cannot exceed 1000 characters'),
  body('price').optional().isNumeric().withMessage('Price must be a valid number')
    .custom(value => value >= 0).withMessage('Price cannot be negative'),
  body('category').optional().isMongoId().withMessage('Invalid category ID'),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
], async (req, res) => {
  try {
    // Check if user is a seller
    if (req.user.role !== 'seller') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Only sellers can update products.'
      });
    }

    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    // Find product and check ownership
    const product = await Product.findOne({ _id: req.params.id, seller: req.user._id });
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found or you do not have permission to update it'
      });
    }

    // Validate category if provided
    if (req.body.category) {
      const categoryDoc = await Category.findById(req.body.category);
      if (!categoryDoc) {
        return res.status(400).json({
          success: false,
          message: 'Selected category does not exist'
        });
      }
      if (!categoryDoc.isActive) {
        return res.status(400).json({
          success: false,
          message: 'Selected category is currently suspended'
        });
      }
    }

    // Update product
    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: updatedProduct
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating product'
    });
  }
});

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private (Sellers only)
router.delete('/:id', protect, async (req, res) => {
  try {
    // Check if user is a seller
    if (req.user.role !== 'seller') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Only sellers can delete products.'
      });
    }

    // Find product and check ownership
    const product = await Product.findOne({ _id: req.params.id, seller: req.user._id });
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found or you do not have permission to delete it'
      });
    }

    await Product.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting product'
    });
  }
});

module.exports = router;