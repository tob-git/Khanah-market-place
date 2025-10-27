const express = require('express');
const mongoose = require('mongoose');
const { protect, requireSuperUser } = require('../middleware/auth');
const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');
const AuditLog = require('../models/AuditLog');

const router = express.Router();

// All routes require super user authentication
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

// ==================== USERS MANAGEMENT ====================

// @desc    Get all users with search and filters
// @route   GET /api/superuser/users
// @access  Super User
router.get('/users', async (req, res) => {
  try {
    const { 
      search, 
      role, 
      isSuspended, 
      page = 1, 
      limit = 20 
    } = req.query;

    const query = {};

    // Search by name or email
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by role
    if (role) {
      query.role = role;
    }

    // Filter by suspension status
    if (isSuspended !== undefined) {
      query.isSuspended = isSuspended === 'true';
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      data: users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching users'
    });
  }
});

// @desc    Suspend a user
// @route   POST /api/superuser/users/:id/suspend
// @access  Super User
router.post('/users/:id/suspend', async (req, res) => {
  try {
    const { reason } = req.body;

    if (!reason) {
      return res.status(400).json({
        success: false,
        message: 'Suspension reason is required'
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.isSuspended) {
      return res.status(400).json({
        success: false,
        message: 'User is already suspended'
      });
    }

    user.isSuspended = true;
    user.suspensionReason = reason;
    user.suspendedAt = new Date();
    user.suspendedBy = null; // superuser
    await user.save();

    // Block all products of the suspended seller
    if (user.role === 'seller') {
      await Product.updateMany(
        { seller: user._id },
        { isActive: false }
      );
    }

    // Create audit log
    await createAuditLog(
      'USER_SUSPENDED',
      'User',
      user._id,
      { reason, userEmail: user.email, userName: user.name },
      req
    );

    res.json({
      success: true,
      message: 'User suspended successfully',
      data: user
    });
  } catch (error) {
    console.error('Error suspending user:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while suspending user'
    });
  }
});

// @desc    Unsuspend a user
// @route   POST /api/superuser/users/:id/unsuspend
// @access  Super User
router.post('/users/:id/unsuspend', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.isSuspended) {
      return res.status(400).json({
        success: false,
        message: 'User is not suspended'
      });
    }

    const oldReason = user.suspensionReason;

    user.isSuspended = false;
    user.suspensionReason = null;
    user.suspendedAt = null;
    user.suspendedBy = null;
    await user.save();

    // Unblock all products of the reinstated seller
    if (user.role === 'seller') {
      await Product.updateMany(
        { seller: user._id },
        { isActive: true }
      );
    }

    // Create audit log
    await createAuditLog(
      'USER_UNSUSPENDED',
      'User',
      user._id,
      { previousReason: oldReason, userEmail: user.email, userName: user.name },
      req
    );

    res.json({
      success: true,
      message: 'User unsuspended successfully',
      data: user
    });
  } catch (error) {
    console.error('Error unsuspending user:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while unsuspending user'
    });
  }
});

// @desc    Delete a user
// @route   DELETE /api/superuser/users/:id
// @access  Super User
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const userData = { email: user.email, name: user.name, role: user.role };

    await User.findByIdAndDelete(req.params.id);

    // Create audit log
    await createAuditLog(
      'USER_DELETED',
      'User',
      req.params.id,
      userData,
      req
    );

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting user'
    });
  }
});

// ==================== PRODUCTS MANAGEMENT ====================

// @desc    Get all products with search and filters
// @route   GET /api/superuser/products
// @access  Super User
router.get('/products', async (req, res) => {
  try {
    const { 
      search, 
      category, 
      isActive, 
      seller,
      page = 1, 
      limit = 20 
    } = req.query;

    const query = {};

    // Search by title or description
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by category
    if (category) {
      query.category = category;
    }

    // Filter by active status
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }

    // Filter by seller
    if (seller) {
      query.seller = seller;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const products = await Product.find(query)
      .populate('seller', 'name email role')
      .populate('category', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Product.countDocuments(query);

    res.json({
      success: true,
      data: products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching products'
    });
  }
});

// @desc    Block/Unblock a product
// @route   PATCH /api/superuser/products/:id/toggle-active
// @access  Super User
router.patch('/products/:id/toggle-active', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('seller', 'name email');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const previousStatus = product.isActive;
    product.isActive = !product.isActive;
    await product.save();

    // Create audit log
    await createAuditLog(
      product.isActive ? 'PRODUCT_UNBLOCKED' : 'PRODUCT_BLOCKED',
      'Product',
      product._id,
      { 
        productTitle: product.title,
        previousStatus,
        newStatus: product.isActive,
        seller: product.seller.email
      },
      req
    );

    res.json({
      success: true,
      message: `Product ${product.isActive ? 'unblocked' : 'blocked'} successfully`,
      data: product
    });
  } catch (error) {
    console.error('Error toggling product status:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating product'
    });
  }
});

// @desc    Delete a product
// @route   DELETE /api/superuser/products/:id
// @access  Super User
router.delete('/products/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('seller', 'name email');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const productData = {
      title: product.title,
      seller: product.seller.email,
      category: product.category
    };

    await Product.findByIdAndDelete(req.params.id);

    // Create audit log
    await createAuditLog(
      'PRODUCT_DELETED',
      'Product',
      req.params.id,
      productData,
      req
    );

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting product'
    });
  }
});

// ==================== AUDIT LOGS ====================

// @desc    Get audit logs with filters
// @route   GET /api/superuser/audit-logs
// @access  Super User
router.get('/audit-logs', async (req, res) => {
  try {
    const { 
      actorType, 
      entityType, 
      action,
      startDate,
      endDate,
      page = 1, 
      limit = 50 
    } = req.query;

    const query = {};

    // Filter by actor type
    if (actorType) {
      query.actorType = actorType;
    }

    // Filter by entity type
    if (entityType) {
      query.entityType = entityType;
    }

    // Filter by action
    if (action) {
      query.action = action;
    }

    // Filter by date range
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) {
        query.timestamp.$gte = new Date(startDate);
      }
      if (endDate) {
        query.timestamp.$lte = new Date(endDate);
      }
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const logs = await AuditLog.find(query)
      .populate('actorId', 'name email role')
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await AuditLog.countDocuments(query);

    res.json({
      success: true,
      data: logs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching audit logs'
    });
  }
});

// ==================== SYSTEM INFORMATION ====================

// @desc    Get system statistics and information
// @route   GET /api/superuser/system/stats
// @access  Super User
router.get('/system/stats', async (req, res) => {
  try {
    const [
      totalUsers,
      totalSellers,
      totalAdmins,
      suspendedUsers,
      totalProducts,
      activeProducts,
      totalCategories,
      activeCategories,
      totalAuditLogs
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'seller' }),
      User.countDocuments({ role: 'admin' }),
      User.countDocuments({ isSuspended: true }),
      Product.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Category.countDocuments(),
      Category.countDocuments({ isActive: true }),
      AuditLog.countDocuments()
    ]);

    // Get database connection status
    const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';

    // Get server uptime
    const uptime = process.uptime();

    // Get environment info (without sensitive data)
    const envInfo = {
      nodeVersion: process.version,
      platform: process.platform,
      mongoUri: process.env.MONGODB_URI ? 'configured' : 'not configured',
      jwtSecret: process.env.JWT_SECRET ? 'configured' : 'not configured',
      superuserConfigured: process.env.SUPERUSER_USERNAME && process.env.SUPERUSER_PASSWORD ? true : false
    };

    res.json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          sellers: totalSellers,
          admins: totalAdmins,
          suspended: suspendedUsers,
          buyers: totalUsers - totalSellers - totalAdmins
        },
        products: {
          total: totalProducts,
          active: activeProducts,
          blocked: totalProducts - activeProducts
        },
        categories: {
          total: totalCategories,
          active: activeCategories,
          suspended: totalCategories - activeCategories
        },
        auditLogs: {
          total: totalAuditLogs
        },
        system: {
          uptime: `${Math.floor(uptime / 3600)}h ${Math.floor((uptime % 3600) / 60)}m`,
          uptimeSeconds: Math.floor(uptime),
          database: {
            status: dbStatus,
            name: mongoose.connection.name
          },
          environment: envInfo,
          memoryUsage: {
            heapUsed: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`,
            heapTotal: `${Math.round(process.memoryUsage().heapTotal / 1024 / 1024)}MB`
          }
        }
      }
    });
  } catch (error) {
    console.error('Error fetching system stats:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching system stats'
    });
  }
});

// @desc    Get recent activity
// @route   GET /api/superuser/system/activity
// @access  Super User
router.get('/system/activity', async (req, res) => {
  try {
    const recentLogs = await AuditLog.find()
      .populate('actorId', 'name email role')
      .sort({ timestamp: -1 })
      .limit(20);

    res.json({
      success: true,
      data: recentLogs
    });
  } catch (error) {
    console.error('Error fetching recent activity:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching activity'
    });
  }
});

module.exports = router;
