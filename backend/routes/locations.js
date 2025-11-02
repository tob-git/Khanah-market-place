const express = require('express');
const Location = require('../models/Location');

const router = express.Router();

// @desc    Get all active locations (public route)
// @route   GET /api/locations
// @access  Public
router.get('/', async (req, res) => {
  try {
    const locations = await Location.find({ isActive: true })
      .select('governorate cities')
      .sort({ governorate: 1 });

    // Transform to the format expected by frontend
    const locationData = {};
    locations.forEach(loc => {
      locationData[loc.governorate] = loc.cities;
    });

    res.json({
      success: true,
      data: locationData
    });
  } catch (error) {
    console.error('Error fetching locations:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching locations'
    });
  }
});

// @desc    Get a specific governorate
// @route   GET /api/locations/:governorate
// @access  Public
router.get('/:governorate', async (req, res) => {
  try {
    const location = await Location.findOne({
      governorate: { $regex: new RegExp(`^${req.params.governorate}$`, 'i') },
      isActive: true
    }).select('governorate cities');

    if (!location) {
      return res.status(404).json({
        success: false,
        message: 'Governorate not found'
      });
    }

    res.json({
      success: true,
      data: {
        governorate: location.governorate,
        cities: location.cities
      }
    });
  } catch (error) {
    console.error('Error fetching governorate:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching governorate'
    });
  }
});

module.exports = router;
