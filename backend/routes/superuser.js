const express = require('express');
const mongoose = require('mongoose');
const { protect, requireSuperUser } = require('../middleware/auth');
const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');
const AuditLog = require('../models/AuditLog');
const Location = require('../models/Location');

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

// ==================== LOCATIONS MANAGEMENT ====================

// @desc    Get all locations (governorates and cities)
// @route   GET /api/superuser/locations
// @access  Super User
router.get('/locations', async (req, res) => {
  try {
    const { search, isActive } = req.query;
    const query = {};

    // Search by governorate name
    if (search) {
      query.governorate = { $regex: search, $options: 'i' };
    }

    // Filter by active status
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }

    const locations = await Location.find(query).sort({ governorate: 1 });

    res.json({
      success: true,
      data: locations
    });
  } catch (error) {
    console.error('Error fetching locations:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching locations'
    });
  }
});

// @desc    Add a new governorate
// @route   POST /api/superuser/locations
// @access  Super User
router.post('/locations', async (req, res) => {
  try {
    const { governorate, cities } = req.body;

    if (!governorate || !governorate.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Governorate name is required'
      });
    }

    // Check if governorate already exists
    const existing = await Location.findOne({ 
      governorate: { $regex: new RegExp(`^${governorate}$`, 'i') } 
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Governorate already exists'
      });
    }

    const location = await Location.create({
      governorate: governorate.trim(),
      cities: cities || [],
      isActive: true
    });

    // Create audit log
    await createAuditLog(
      'LOCATION_ADDED',
      'Location',
      location._id,
      { governorate: location.governorate, citiesCount: location.cities.length },
      req
    );

    res.status(201).json({
      success: true,
      message: 'Governorate added successfully',
      data: location
    });
  } catch (error) {
    console.error('Error adding location:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding location'
    });
  }
});

// @desc    Update a governorate
// @route   PUT /api/superuser/locations/:id
// @access  Super User
router.put('/locations/:id', async (req, res) => {
  try {
    const { governorate, cities, isActive } = req.body;

    const location = await Location.findById(req.params.id);

    if (!location) {
      return res.status(404).json({
        success: false,
        message: 'Location not found'
      });
    }

    const oldData = { 
      governorate: location.governorate, 
      citiesCount: location.cities.length,
      isActive: location.isActive
    };

    // Update fields
    if (governorate !== undefined && governorate.trim()) {
      location.governorate = governorate.trim();
    }
    if (cities !== undefined && Array.isArray(cities)) {
      location.cities = cities;
    }
    if (isActive !== undefined) {
      location.isActive = isActive;
    }

    await location.save();

    // Create audit log
    await createAuditLog(
      'LOCATION_UPDATED',
      'Location',
      location._id,
      { 
        oldData,
        newData: { 
          governorate: location.governorate, 
          citiesCount: location.cities.length,
          isActive: location.isActive
        }
      },
      req
    );

    res.json({
      success: true,
      message: 'Location updated successfully',
      data: location
    });
  } catch (error) {
    console.error('Error updating location:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating location'
    });
  }
});

// @desc    Add a city to a governorate
// @route   POST /api/superuser/locations/:id/cities
// @access  Super User
router.post('/locations/:id/cities', async (req, res) => {
  try {
    const { city } = req.body;

    if (!city || !city.trim()) {
      return res.status(400).json({
        success: false,
        message: 'City name is required'
      });
    }

    const location = await Location.findById(req.params.id);

    if (!location) {
      return res.status(404).json({
        success: false,
        message: 'Location not found'
      });
    }

    // Check if city already exists
    if (location.cities.includes(city.trim())) {
      return res.status(400).json({
        success: false,
        message: 'City already exists in this governorate'
      });
    }

    location.cities.push(city.trim());
    await location.save();

    // Create audit log
    await createAuditLog(
      'CITY_ADDED',
      'Location',
      location._id,
      { governorate: location.governorate, city: city.trim() },
      req
    );

    res.json({
      success: true,
      message: 'City added successfully',
      data: location
    });
  } catch (error) {
    console.error('Error adding city:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding city'
    });
  }
});

// @desc    Remove a city from a governorate
// @route   DELETE /api/superuser/locations/:id/cities/:cityName
// @access  Super User
router.delete('/locations/:id/cities/:cityName', async (req, res) => {
  try {
    const location = await Location.findById(req.params.id);

    if (!location) {
      return res.status(404).json({
        success: false,
        message: 'Location not found'
      });
    }

    const cityName = decodeURIComponent(req.params.cityName);
    const cityIndex = location.cities.indexOf(cityName);

    if (cityIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'City not found in this governorate'
      });
    }

    location.cities.splice(cityIndex, 1);
    await location.save();

    // Create audit log
    await createAuditLog(
      'CITY_REMOVED',
      'Location',
      location._id,
      { governorate: location.governorate, city: cityName },
      req
    );

    res.json({
      success: true,
      message: 'City removed successfully',
      data: location
    });
  } catch (error) {
    console.error('Error removing city:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while removing city'
    });
  }
});

// @desc    Delete a governorate
// @route   DELETE /api/superuser/locations/:id
// @access  Super User
router.delete('/locations/:id', async (req, res) => {
  try {
    const location = await Location.findById(req.params.id);

    if (!location) {
      return res.status(404).json({
        success: false,
        message: 'Location not found'
      });
    }

    const locationData = {
      governorate: location.governorate,
      citiesCount: location.cities.length
    };

    await Location.findByIdAndDelete(req.params.id);

    // Create audit log
    await createAuditLog(
      'LOCATION_DELETED',
      'Location',
      req.params.id,
      locationData,
      req
    );

    res.json({
      success: true,
      message: 'Location deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting location:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting location'
    });
  }
});

module.exports = router;
