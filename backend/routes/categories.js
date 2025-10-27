const express = require('express');
const { body, validationResult } = require('express-validator');
const Category = require('../models/Category');
const Product = require('../models/Product');
const { protect, requireSuperUser } = require('../middleware/auth');
const AuditLog = require('../models/AuditLog');

const router = express.Router();

// @desc    Get active categories for product creation
// @route   GET /api/categories/active
// @access  Public
router.get('/active', async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true })
      .select('name description')
      .sort({ name: 1 });

    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('Error fetching active categories:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching categories'
    });
  }
});

// All routes below require super user authentication
router.use(protect);
router.use(requireSuperUser);

// Helper function to create audit log
const createAuditLog = async (action, entityType, entityId, details, req) => {
  await AuditLog.create({
    actorId: null,
    actorType: 'superuser',
    actorEmail: 'superuser',
    action,
    entityType,
    entityId,
    details,
    ipAddress: req.ip || req.connection.remoteAddress
  });
};

// @desc    Get all categories
// @route   GET /api/superuser/categories
// @access  Super User
router.get('/', async (req, res) => {
  try {
    const { search, isActive, page = 1, limit = 20 } = req.query;

    const query = {};

    // Search by name or description
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by active status
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const categories = await Category.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Category.countDocuments(query);

    res.json({
      success: true,
      data: categories,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching categories'
    });
  }
});

// @desc    Create a new category
// @route   POST /api/superuser/categories
// @access  Super User
router.post('/', [
  body('name').notEmpty().withMessage('Category name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Category name must be between 2 and 50 characters'),
  body('description').optional().isLength({ max: 200 }).withMessage('Description cannot exceed 200 characters')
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

    const { name, description } = req.body;

    // Check if category already exists
    const existingCategory = await Category.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
    if (existingCategory) {
      return res.status(400).json({
        success: false,
        message: 'Category with this name already exists'
      });
    }

    // Create category
    const category = await Category.create({
      name,
      description: description || ''
    });

    // Create audit log
    await createAuditLog(
      'CATEGORY_CREATED',
      'Category',
      category._id,
      { name, description },
      req
    );

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: category
    });
  } catch (error) {
    console.error('Error creating category:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating category'
    });
  }
});

// @desc    Update a category
// @route   PUT /api/superuser/categories/:id
// @access  Super User
router.put('/:id', [
  body('name').optional().isLength({ min: 2, max: 50 }).withMessage('Category name must be between 2 and 50 characters'),
  body('description').optional().isLength({ max: 200 }).withMessage('Description cannot exceed 200 characters')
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

    const { name, description } = req.body;

    // Check if category exists
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Check if new name conflicts with existing category
    if (name && name !== category.name) {
      const existingCategory = await Category.findOne({
        name: { $regex: new RegExp(`^${name}$`, 'i') },
        _id: { $ne: req.params.id }
      });
      if (existingCategory) {
        return res.status(400).json({
          success: false,
          message: 'Category with this name already exists'
        });
      }
    }

    // Update category
    const oldData = { name: category.name, description: category.description };
    if (name !== undefined) category.name = name;
    if (description !== undefined) category.description = description;

    await category.save();

    // Create audit log
    await createAuditLog(
      'CATEGORY_UPDATED',
      'Category',
      category._id,
      { oldData, newData: { name: category.name, description: category.description } },
      req
    );

    res.json({
      success: true,
      message: 'Category updated successfully',
      data: category
    });
  } catch (error) {
    console.error('Error updating category:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating category'
    });
  }
});

// @desc    Suspend/Unsuspend a category
// @route   PATCH /api/superuser/categories/:id/toggle-active
// @access  Super User
router.patch('/:id/toggle-active', async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    const previousStatus = category.isActive;
    category.isActive = !category.isActive;
    await category.save();

    // Block/unblock all products in this category
    await Product.updateMany(
      { category: category._id },
      { isActive: category.isActive }
    );

    // Create audit log
    await createAuditLog(
      category.isActive ? 'CATEGORY_UNSUSPENDED' : 'CATEGORY_SUSPENDED',
      'Category',
      category._id,
      {
        categoryName: category.name,
        previousStatus,
        newStatus: category.isActive
      },
      req
    );

    res.json({
      success: true,
      message: `Category ${category.isActive ? 'unsuspended' : 'suspended'} successfully`,
      data: category
    });
  } catch (error) {
    console.error('Error toggling category status:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating category'
    });
  }
});

// @desc    Delete a category
// @route   DELETE /api/superuser/categories/:id
// @access  Super User
router.delete('/:id', async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Check if category has products
    const productCount = await Product.countDocuments({ category: category._id });
    if (productCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete category with ${productCount} products. Move or delete products first.`
      });
    }

    const categoryData = {
      name: category.name,
      description: category.description,
      isActive: category.isActive
    };

    await Category.findByIdAndDelete(req.params.id);

    // Create audit log
    await createAuditLog(
      'CATEGORY_DELETED',
      'Category',
      req.params.id,
      categoryData,
      req
    );

    res.json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting category'
    });
  }
});

module.exports = router;