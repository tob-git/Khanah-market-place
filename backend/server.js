const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const { initializeSuperUser } = require('./utils/superuser');
const { initializeCategories } = require('./scripts/initCategories');
const { initializeLocations } = require('./scripts/initLocations');

// Import routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const commentRoutes = require('./routes/comments');
const reviewRoutes = require('./routes/reviews');
const superuserRoutes = require('./routes/superuser');
const categoryRoutes = require('./routes/categories');
const locationRoutes = require('./routes/locations');
const flagRoutes = require('./routes/flags');
const ratingRoutes = require('./routes/ratings');

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/marketplace', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  console.log('MongoDB connected');
  
  // Initialize super user after DB connection
  await initializeSuperUser();

  // Initialize default categories
  await initializeCategories();

  // Initialize default locations (Egyptian governorates and cities)
  await initializeLocations();
})
.catch(err => console.log('MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/superuser', superuserRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/superuser/categories', categoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/flags', flagRoutes);
app.use('/api/ratings', ratingRoutes);

// Basic route
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to the Marketplace API', status: 'running' });
});

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ 
    message: 'API is healthy',
    timestamp: new Date().toISOString(),
    status: 'ok'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});