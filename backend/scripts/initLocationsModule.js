const Location = require('../models/Location');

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

module.exports = { initializeLocations };
