const mongoose = require('mongoose');
const Category = require('../models/Category');
require('dotenv').config();

const defaultCategories = [
  { name: 'Electronics', description: 'Electronic devices and gadgets' },
  { name: 'Clothing', description: 'Apparel and fashion items' },
  { name: 'Books', description: 'Books and educational materials' },
  { name: 'Home & Garden', description: 'Home improvement and garden supplies' },
  { name: 'Sports', description: 'Sports equipment and accessories' },
  { name: 'Toys', description: 'Toys and games for children' },
  { name: 'Beauty', description: 'Beauty and personal care products' },
  { name: 'Food', description: 'Food and beverage items' },
  { name: 'Other', description: 'Miscellaneous items' }
];

async function initializeCategories() {
  try {
    // Check if categories already exist
    const existingCount = await Category.countDocuments();
    if (existingCount > 0) {
      console.log('Categories already initialized');
      return;
    }

    // Create default categories
    const categories = await Category.insertMany(defaultCategories);
    console.log(`Successfully created ${categories.length} default categories`);

  } catch (error) {
    console.error('Error initializing categories:', error);
  }
}

module.exports = { initializeCategories };