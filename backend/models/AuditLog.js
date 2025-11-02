const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  actorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null // null for superuser actions
  },
  actorType: {
    type: String,
    enum: ['user', 'seller', 'admin', 'superuser'],
    required: true
  },
  actorEmail: {
    type: String,
    required: true
  },
  action: {
    type: String,
    required: true,
    // Examples: 'USER_SUSPENDED', 'USER_UNSUSPENDED', 'PRODUCT_BLOCKED', 'ORDER_FORCE_TRANSITIONED', etc.
  },
  entityType: {
    type: String,
    required: true,
    enum: ['User', 'Product', 'Order', 'Category', 'Flag', 'Comment', 'Coupon', 'System', 'Location']
  },
  entityId: {
    type: mongoose.Schema.Types.ObjectId,
    default: null
  },
  details: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  ipAddress: {
    type: String
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for efficient queries
auditLogSchema.index({ actorType: 1, timestamp: -1 });
auditLogSchema.index({ entityType: 1, entityId: 1 });
auditLogSchema.index({ timestamp: -1 });
auditLogSchema.index({ action: 1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
