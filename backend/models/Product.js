const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Product title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Product description is required'],
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  price: {
    type: Number,
    required: [true, 'Product price is required'],
    min: [0, 'Price cannot be negative']
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Product category is required']
  },
  stock: {
    type: Number,
    required: [true, 'Stock quantity is required'],
    min: [0, 'Stock cannot be negative'],
    default: 0
  },
  deliveryTime: {
    min: {
      type: Number,
      required: [true, 'Minimum delivery time is required'],
      min: [1, 'Minimum delivery time must be at least 1 day']
    },
    max: {
      type: Number,
      required: [true, 'Maximum delivery time is required'],
      min: [1, 'Maximum delivery time must be at least 1 day']
    }
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  images: [{
    type: String,
    validate: {
      validator: function(v) {
        return /^https?:\/\/.+\.(jpg|jpeg|png|gif)$/i.test(v);
      },
      message: 'Invalid image URL format'
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  shippingLocations: [{
    governorate: {
      type: String,
      required: true
    },
    cities: [{
      type: String,
      required: true
    }]
  }]
}, {
  timestamps: true
});

// Validation: max delivery time should be >= min delivery time
productSchema.pre('save', function(next) {
  if (this.deliveryTime.max < this.deliveryTime.min) {
    next(new Error('Maximum delivery time cannot be less than minimum delivery time'));
  }
  next();
});

// Index for efficient searches
productSchema.index({ seller: 1, isActive: 1 });
productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Product', productSchema);