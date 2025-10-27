const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Check if this is a superuser token
      if (decoded.role === 'superuser') {
        req.user = {
          _id: 'superuser',
          role: 'superuser',
          email: 'superuser',
          isSuperUser: true
        };
        return next();
      }

      // Get user from token
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({ message: 'User not found' });
      }

      // Check if user is suspended (does not apply to superuser)
      if (req.user.isSuspended) {
        return res.status(403).json({ 
          message: 'Account suspended',
          reason: req.user.suspensionReason,
          suspendedAt: req.user.suspendedAt
        });
      }

      next();
    } catch (error) {
      console.error('JWT verification failed:', error.message);
      if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({ message: 'Invalid token, please login again' });
      }
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({ message: 'Token expired, please login again' });
      }
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

// Middleware to check if user is a superuser
const requireSuperUser = (req, res, next) => {
  if (req.user && req.user.isSuperUser) {
    return next();
  }
  return res.status(403).json({ 
    message: 'Access denied. Super user privileges required.' 
  });
};

// Middleware to check if user is admin or superuser
const requireAdmin = (req, res, next) => {
  if (req.user && (req.user.role === 'admin' || req.user.isSuperUser)) {
    return next();
  }
  return res.status(403).json({ 
    message: 'Access denied. Admin privileges required.' 
  });
};

module.exports = { protect, requireSuperUser, requireAdmin };