const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema({
  governorate: {
    type: String,
    required: [true, 'Please provide a governorate name'],
    trim: true,
    unique: true
  },
  cities: [{
    type: String,
    trim: true
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt timestamp before saving
locationSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Location', locationSchema);
