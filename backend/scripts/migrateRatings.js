const mongoose = require('mongoose');
const Rating = require('../models/Rating');
require('dotenv').config();

const migrateRatings = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Find all ratings without a product field
    const oldRatings = await Rating.find({ product: { $exists: false } });
    
    console.log(`Found ${oldRatings.length} old ratings without product field`);

    if (oldRatings.length > 0) {
      // Delete old ratings
      const result = await Rating.deleteMany({ product: { $exists: false } });
      console.log(`Deleted ${result.deletedCount} old ratings`);
      console.log('Migration complete! Users can now rate products individually.');
    } else {
      console.log('No old ratings found. Database is up to date.');
    }

    await mongoose.connection.close();
    console.log('Database connection closed');
  } catch (error) {
    console.error('Migration error:', error);
    process.exit(1);
  }
};

migrateRatings();
