const express = require('express');
const { body, validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Location = require('../models/Location');
const { protect } = require('../middleware/auth');
const { validateSuperUser, isSuperUserInitialized } = require('../utils/superuser');
const AuditLog = require('../models/AuditLog');

const router = express.Router();

// Generate JWT token
const generateToken = (id, role = null) => {
  const payload = role ? { id, role } : { id };
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// Helper function to validate and mark addresses
const validateAddresses = async (addresses) => {
  if (!addresses || addresses.length === 0) {
    return addresses;
  }

  // Get all active locations
  const activeLocations = await Location.find({ isActive: true });
  const locationMap = {};
  
  activeLocations.forEach(loc => {
    locationMap[loc.governorate] = loc.cities;
  });

  // Mark addresses with invalid governorates or cities
  return addresses.map(address => {
    const isValidGovernorate = locationMap.hasOwnProperty(address.governorate);
    const isValidCity = isValidGovernorate && locationMap[address.governorate].includes(address.city);
    
    return {
      ...address.toObject ? address.toObject() : address,
      isDeactivated: !isValidGovernorate || !isValidCity,
      deactivationReason: !isValidGovernorate 
        ? 'Governorate is no longer available'
        : !isValidCity 
        ? 'City is no longer available in this governorate'
        : null
    };
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
router.post('/register', [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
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

    const { name, email, password, role } = req.body;

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role: role || 'user'
    });

    if (user) {
      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          createdAt: user.createdAt,
          token: generateToken(user._id)
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Invalid user data'
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
router.post('/login', [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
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

    const { email, password } = req.body;

    // Check if user exists
    const user = await User.findOne({ email }).select('+password');
    
    if (user && (await user.comparePassword(password))) {
      res.json({
        success: true,
        message: 'Login successful',
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          createdAt: user.createdAt,
          token: generateToken(user._id)
        }
      });
    } else {
      res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
router.get('/profile', protect, async (req, res) => {
  try {
    // req.user is already populated by the middleware
    const user = req.user;
    
    // Validate addresses against active locations
    const validatedAddresses = await validateAddresses(user.addresses);
    
    res.json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        addresses: validatedAddresses,
        serviceAreas: user.serviceAreas,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
router.put('/profile', protect, async (req, res) => {
  try {
    const { addresses, serviceAreas } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Update addresses if provided
    if (addresses !== undefined) {
      user.addresses = addresses;
    }

    // Update service areas if provided
    if (serviceAreas !== undefined) {
      user.serviceAreas = serviceAreas;
    }

    await user.save();

    // Validate addresses before sending response
    const validatedAddresses = await validateAddresses(user.addresses);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        addresses: validatedAddresses,
        serviceAreas: user.serviceAreas,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
router.post('/logout', protect, (req, res) => {
  res.json({
    success: true,
    message: 'User logged out successfully'
  });
});

// @desc    Super user login
// @route   POST /api/auth/superuser
// @access  Public
router.post('/superuser', [
  body('username').notEmpty().withMessage('Username is required'),
  body('password').notEmpty().withMessage('Password is required'),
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

    // Check if super user is initialized
    if (!isSuperUserInitialized()) {
      return res.status(503).json({
        success: false,
        message: 'Super user is not configured'
      });
    }

    const { username, password } = req.body;

    // Validate credentials
    const isValid = await validateSuperUser(username, password);

    if (!isValid) {
      // Log failed attempt
      await AuditLog.create({
        actorId: null,
        actorType: 'superuser',
        actorEmail: username,
        action: 'SUPERUSER_LOGIN_FAILED',
        entityType: 'System',
        details: {
          username,
          reason: 'Invalid credentials'
        },
        ipAddress: req.ip || req.connection.remoteAddress
      });

      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Generate token with superuser role
    const token = generateToken('superuser', 'superuser');

    // Log successful login
    await AuditLog.create({
      actorId: null,
      actorType: 'superuser',
      actorEmail: username,
      action: 'SUPERUSER_LOGIN_SUCCESS',
      entityType: 'System',
      details: {
        username
      },
      ipAddress: req.ip || req.connection.remoteAddress
    });

    res.json({
      success: true,
      message: 'Super user login successful',
      data: {
        username,
        role: 'superuser',
        token
      }
    });

  } catch (error) {
    console.error('Super user login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;