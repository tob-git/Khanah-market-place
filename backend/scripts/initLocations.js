const mongoose = require('mongoose');
const Location = require('../models/Location');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const EGYPTIAN_GOVERNORATES = {
  'Cairo': ['Nasr City', 'Heliopolis', 'Maadi', 'Zamalek', 'Downtown', 'New Cairo', '6th of October', 'Obour City'],
  'Alexandria': ['Montaza', 'Miami', 'Smouha', 'Sidi Gaber', 'Sporting', 'Agami'],
  'Giza': ['Dokki', 'Mohandessin', 'Haram', '6th of October City', 'Sheikh Zayed'],
  'Qalyubia': ['Banha', 'Shubra El-Kheima', 'Qalyub', 'Khanka'],
  'Port Said': ['Port Said City', 'Port Fouad'],
  'Suez': ['Suez City', 'Ain Sokhna'],
  'Dakahlia': ['Mansoura', 'Talkha', 'Mit Ghamr', 'Dekernes'],
  'Sharqia': ['Zagazig', '10th of Ramadan City', 'Belbeis'],
  'Monufia': ['Shibin El Kom', 'Menouf', 'Ashmoun'],
  'Gharbia': ['Tanta', 'Mahalla El Kubra', 'Kafr El Zayat'],
  'Beheira': ['Damanhour', 'Kafr El Dawwar', 'Rashid'],
  'Kafr El Sheikh': ['Kafr El Sheikh City', 'Desouk', 'Fuwwah'],
  'Ismailia': ['Ismailia City', 'Fayed', 'Qantara'],
  'Damietta': ['Damietta City', 'New Damietta', 'Ras El Bar'],
  'Faiyum': ['Faiyum City', 'Ibsheway', 'Tamiya'],
  'Beni Suef': ['Beni Suef City', 'New Beni Suef', 'Biba'],
  'Minya': ['Minya City', 'Mallawi', 'Samalut'],
  'Asyut': ['Asyut City', 'New Asyut', 'Manfalut'],
  'Sohag': ['Sohag City', 'Akhmim', 'Girga'],
  'Qena': ['Qena City', 'Nag Hammadi', 'Qus'],
  'Aswan': ['Aswan City', 'Kom Ombo', 'Edfu'],
  'Luxor': ['Luxor City', 'Karnak', 'West Bank'],
  'Red Sea': ['Hurghada', 'Safaga', 'Marsa Alam', 'El Gouna'],
  'New Valley': ['Kharga', 'Dakhla', 'Farafra'],
  'Matrouh': ['Marsa Matrouh', 'El Alamein', 'Siwa'],
  'North Sinai': ['Arish', 'Sheikh Zuweid', 'Rafah'],
  'South Sinai': ['Sharm El Sheikh', 'Dahab', 'Nuweiba', 'Taba']
};

// Function for automatic initialization on server startup
async function initializeLocations() {
  try {
    // Check if locations already exist
    const existingCount = await Location.countDocuments();
    if (existingCount > 0) {
      console.log('Locations already initialized');
      return;
    }

    // Insert locations
    const locations = Object.entries(EGYPTIAN_GOVERNORATES).map(([governorate, cities]) => ({
      governorate,
      cities,
      isActive: true
    }));

    const createdLocations = await Location.insertMany(locations);
    console.log(`Successfully created ${createdLocations.length} governorates with their cities`);

  } catch (error) {
    console.error('Error initializing locations:', error);
  }
}

// Manual initialization script (run with: node scripts/initLocations.js)
const manualInitialize = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected');

    // Check if locations already exist
    const existingCount = await Location.countDocuments();
    
    if (existingCount > 0) {
      console.log(`ℹ️  Found ${existingCount} existing locations in database`);
      const answer = await new Promise((resolve) => {
        const readline = require('readline').createInterface({
          input: process.stdin,
          output: process.stdout
        });
        readline.question('Do you want to clear existing data and reinitialize? (yes/no): ', (ans) => {
          readline.close();
          resolve(ans.toLowerCase());
        });
      });

      if (answer !== 'yes' && answer !== 'y') {
        console.log('❌ Initialization cancelled');
        process.exit(0);
      }

      // Clear existing locations
      await Location.deleteMany({});
      console.log('🗑️  Cleared existing locations');
    }

    // Insert locations
    const locations = Object.entries(EGYPTIAN_GOVERNORATES).map(([governorate, cities]) => ({
      governorate,
      cities,
      isActive: true
    }));

    await Location.insertMany(locations);
    console.log(`✅ Successfully initialized ${locations.length} governorates with their cities`);

    // Display summary
    const allLocations = await Location.find().sort({ governorate: 1 });
    console.log('\n📍 Locations in database:');
    allLocations.forEach(loc => {
      console.log(`   ${loc.governorate}: ${loc.cities.length} cities`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error initializing locations:', error);
    process.exit(1);
  }
};

// If this file is run directly (not imported), execute manual initialization
if (require.main === module) {
  manualInitialize();
}

module.exports = { initializeLocations };
