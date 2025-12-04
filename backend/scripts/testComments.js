// Sample script to add test comments for AI summary testing
// This would typically be run once to populate test data

const mongoose = require('mongoose');
const Comment = require('../models/Comment');
const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');

// Sample comments for testing AI summary
const sampleComments = [
  {
    content: "Great product! Really happy with the quality and fast delivery. Highly recommend!",
    sentiment: "positive"
  },
  {
    content: "The item arrived damaged unfortunately. The packaging wasn't great but customer service was helpful.",
    sentiment: "negative"
  },
  {
    content: "Good value for money. The product works as described, though delivery took a bit longer than expected.",
    sentiment: "neutral"
  },
  {
    content: "Excellent quality! This exceeded my expectations. Will definitely buy again.",
    sentiment: "positive"
  },
  {
    content: "Product is okay but not amazing. It does the job but nothing special about it.",
    sentiment: "neutral"
  },
  {
    content: "Terrible quality. Broke after just one use. Would not recommend to anyone.",
    sentiment: "negative"
  },
  {
    content: "Amazing product! Great quality, fast shipping, and excellent customer service. Perfect!",
    sentiment: "positive"
  },
  {
    content: "The product is good but the price is a bit high for what you get. Still satisfied overall.",
    sentiment: "neutral"
  }
];

// This function would be used in development to create test data
async function createTestComments(productId) {
  try {
    // This is just a reference - in actual implementation,
    // comments would be created through real orders and user interactions
    console.log('Sample comments for AI testing:', sampleComments);
    console.log('Product ID for testing:', productId);
    
    // In real scenario, comments come from actual orders
    return sampleComments;
  } catch (error) {
    console.error('Error creating test comments:', error);
  }
}

module.exports = { sampleComments, createTestComments };