require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Location = require('../models/Location');
const ProductReview = require('../models/ProductReview');
const Rating = require('../models/Rating');
const Comment = require('../models/Comment');
const Flag = require('../models/flag');
const AuditLog = require('../models/AuditLog');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ Database connection error:', error);
    process.exit(1);
  }
};

// Function to delete all data
const deleteAllData = async () => {
  console.log('\n🗑️  Deleting all existing data and indexes...');
  
  try {
    // Drop collections to also remove indexes
    const collections = await mongoose.connection.db.listCollections().toArray();
    const collectionNames = collections.map(c => c.name);
    
    for (const collectionName of collectionNames) {
      if (!collectionName.startsWith('system.')) {
        await mongoose.connection.db.dropCollection(collectionName);
        console.log(`   ✓ ${collectionName} collection dropped`);
      }
    }
    
    console.log('✅ All data and indexes deleted successfully\n');
  } catch (error) {
    // If collections don't exist, that's fine
    if (error.code !== 26) { // NamespaceNotFound error
      console.error('❌ Error deleting data:', error);
      throw error;
    }
    console.log('✅ Database was already empty\n');
  }
};

// Seed Locations
const seedLocations = async () => {
  console.log('📍 Seeding locations...');
  
  const locations = [
    {
      governorate: 'Cairo',
      cities: ['Nasr City', 'Heliopolis', 'Maadi', 'Zamalek', 'Downtown', 'New Cairo', '6th of October', 'Giza', 'Obour']
    },
    {
      governorate: 'Alexandria',
      cities: ['Sidi Gaber', 'Sporting', 'Stanley', 'Miami', 'Smouha', 'Montazah', 'Downtown']
    },
    {
      governorate: 'Giza',
      cities: ['Dokki', 'Mohandessin', 'Haram', 'Faisal', '6th of October', 'Sheikh Zayed']
    },
    {
      governorate: 'Qalyubia',
      cities: ['Shubra El-Kheima', 'Banha', 'Qalyub', 'Khanka']
    },
    {
      governorate: 'Dakahlia',
      cities: ['Mansoura', 'Mit Ghamr', 'Talkha', 'Dekernes']
    },
    {
      governorate: 'Gharbia',
      cities: ['Tanta', 'Mahalla El Kubra', 'Kafr El Zayat', 'Zefta']
    },
    {
      governorate: 'Monufia',
      cities: ['Shibin El Kom', 'Menouf', 'Ashmoun', 'Tala']
    },
    {
      governorate: 'Beheira',
      cities: ['Damanhour', 'Kafr El Dawwar', 'Rashid', 'Edku']
    }
  ];
  
  await Location.insertMany(locations);
  console.log(`   ✓ ${locations.length} locations created\n`);
  return locations;
};

// Seed Categories
const seedCategories = async () => {
  console.log('📂 Seeding categories...');
  
  const categories = [
    { name: 'Electronics', description: 'Electronic devices and gadgets' },
    { name: 'Fashion', description: 'Clothing, shoes, and accessories' },
    { name: 'Home & Garden', description: 'Furniture and home decor' },
    { name: 'Books', description: 'Books and educational materials' },
    { name: 'Sports & Outdoors', description: 'Sports equipment and outdoor gear' },
    { name: 'Toys & Games', description: 'Toys for children and games' },
    { name: 'Beauty & Health', description: 'Beauty products and health items' },
    { name: 'Automotive', description: 'Car parts and accessories' },
    { name: 'Food & Beverages', description: 'Food items and drinks' },
    { name: 'Office Supplies', description: 'Office equipment and stationery' }
  ];
  
  const createdCategories = await Category.insertMany(categories);
  console.log(`   ✓ ${createdCategories.length} categories created\n`);
  return createdCategories;
};

// Seed Users
const seedUsers = async () => {
  console.log('👥 Seeding users...');
  
  const hashedPassword = await bcrypt.hash('password123', 10);
  
  const users = [
    {
      name: 'Admin User',
      email: 'admin@marketplace.com',
      password: hashedPassword,
      role: 'admin',
      addresses: [{
        label: 'Home',
        fullName: 'Admin User',
        phone: '01234567890',
        governorate: 'Cairo',
        city: 'Nasr City',
        street: 'Abbas El Akkad Street',
        building: '10',
        floor: '3',
        apartment: '5',
        landmark: 'Near City Stars',
        isDefault: true
      }]
    },
    {
      name: 'John Seller',
      email: 'seller1@marketplace.com',
      password: hashedPassword,
      role: 'seller',
      serviceAreas: [
        { governorate: 'Cairo', cities: ['Nasr City', 'Heliopolis', 'New Cairo'] },
        { governorate: 'Giza', cities: ['Dokki', 'Mohandessin', '6th of October'] }
      ],
      addresses: [{
        label: 'Shop',
        fullName: 'John Seller',
        phone: '01111111111',
        governorate: 'Cairo',
        city: 'Heliopolis',
        street: 'El Hegaz Street',
        building: '15',
        floor: '1',
        apartment: '2',
        landmark: 'Near Merryland Park',
        isDefault: true
      }]
    },
    {
      name: 'Sarah Seller',
      email: 'seller2@marketplace.com',
      password: hashedPassword,
      role: 'seller',
      serviceAreas: [
        { governorate: 'Alexandria', cities: ['Sidi Gaber', 'Sporting', 'Stanley'] },
        { governorate: 'Cairo', cities: ['Maadi', 'Zamalek'] }
      ],
      addresses: [{
        label: 'Store',
        fullName: 'Sarah Seller',
        phone: '01222222222',
        governorate: 'Alexandria',
        city: 'Sporting',
        street: 'Mostafa Kamel Street',
        building: '20',
        floor: '2',
        apartment: '3',
        landmark: 'Near Sporting Club',
        isDefault: true
      }]
    },
    {
      name: 'Mike Seller',
      email: 'seller3@marketplace.com',
      password: hashedPassword,
      role: 'seller',
      serviceAreas: [
        { governorate: 'Giza', cities: ['Haram', 'Faisal', 'Sheikh Zayed'] },
        { governorate: 'Cairo', cities: ['Downtown', '6th of October'] }
      ],
      addresses: [{
        label: 'Business',
        fullName: 'Mike Seller',
        phone: '01333333333',
        governorate: 'Giza',
        city: 'Mohandessin',
        street: 'Gameat El Dowal Street',
        building: '25',
        floor: '4',
        apartment: '6',
        landmark: 'Near Shooting Club',
        isDefault: true
      }]
    },
    {
      name: 'Alice Buyer',
      email: 'buyer1@marketplace.com',
      password: hashedPassword,
      role: 'user',
      addresses: [{
        label: 'Home',
        fullName: 'Alice Buyer',
        phone: '01444444444',
        governorate: 'Cairo',
        city: 'Maadi',
        street: 'Road 9',
        building: '30',
        floor: '5',
        apartment: '7',
        landmark: 'Near Carrefour',
        isDefault: true
      }]
    },
    {
      name: 'Bob Buyer',
      email: 'buyer2@marketplace.com',
      password: hashedPassword,
      role: 'user',
      addresses: [
        {
          label: 'Home',
          fullName: 'Bob Buyer',
          phone: '01555555555',
          governorate: 'Giza',
          city: 'Sheikh Zayed',
          street: 'Central Axis',
          building: '40',
          floor: '2',
          apartment: '8',
          landmark: 'Near Arkan Mall',
          isDefault: true
        },
        {
          label: 'Office',
          fullName: 'Bob Buyer',
          phone: '01555555555',
          governorate: 'Cairo',
          city: 'New Cairo',
          street: '90th Street',
          building: '50',
          floor: '10',
          apartment: '15',
          landmark: 'Near AUC',
          isDefault: false
        }
      ]
    },
    {
      name: 'Emma Buyer',
      email: 'buyer3@marketplace.com',
      password: hashedPassword,
      role: 'user',
      addresses: [{
        label: 'Apartment',
        fullName: 'Emma Buyer',
        phone: '01666666666',
        governorate: 'Alexandria',
        city: 'Stanley',
        street: 'Corniche',
        building: '60',
        floor: '8',
        apartment: '12',
        landmark: 'Stanley Bridge',
        isDefault: true
      }]
    }
  ];
  
  const createdUsers = await User.insertMany(users);
  console.log(`   ✓ ${createdUsers.length} users created\n`);
  return createdUsers;
};

// Seed Products
const seedProducts = async (categories, sellers) => {
  console.log('🛍️  Seeding products...');
  
  const products = [
    // Electronics
    {
      title: 'Wireless Bluetooth Headphones',
      description: 'High-quality wireless headphones with noise cancellation and 30-hour battery life.',
      price: 1299,
      category: categories.find(c => c.name === 'Electronics')._id,
      stock: 50,
      deliveryTime: { min: 2, max: 5 },
      seller: sellers[0]._id,
      images: ['https://picsum.photos/400/400.jpg']
    },
    {
      title: 'Smart Watch Pro',
      description: 'Feature-rich smartwatch with fitness tracking, heart rate monitor, and GPS.',
      price: 2499,
      category: categories.find(c => c.name === 'Electronics')._id,
      stock: 30,
      deliveryTime: { min: 1, max: 3 },
      seller: sellers[0]._id,
      images: ['https://picsum.photos/401/401.jpg']
    },
    {
      title: 'Laptop Stand Aluminum',
      description: 'Ergonomic adjustable laptop stand for better posture and cooling.',
      price: 349,
      category: categories.find(c => c.name === 'Electronics')._id,
      stock: 75,
      deliveryTime: { min: 2, max: 4 },
      seller: sellers[1]._id,
      images: ['https://picsum.photos/402/402.jpg']
    },
    {
      title: 'Wireless Mouse',
      description: 'Ergonomic wireless mouse with rechargeable battery and precision tracking.',
      price: 299,
      category: categories.find(c => c.name === 'Electronics')._id,
      stock: 100,
      deliveryTime: { min: 1, max: 2 },
      seller: sellers[2]._id,
      images: ['https://picsum.photos/403/403.jpg']
    },
    
    // Fashion
    {
      title: 'Cotton T-Shirt Pack (3 pieces)',
      description: 'Comfortable 100% cotton t-shirts in assorted colors. Perfect for everyday wear.',
      price: 299,
      category: categories.find(c => c.name === 'Fashion')._id,
      stock: 120,
      deliveryTime: { min: 3, max: 7 },
      seller: sellers[1]._id,
      images: ['https://picsum.photos/404/404.jpg']
    },
    {
      title: 'Denim Jeans Classic Fit',
      description: 'High-quality denim jeans with classic fit and comfortable stretch.',
      price: 599,
      category: categories.find(c => c.name === 'Fashion')._id,
      stock: 80,
      deliveryTime: { min: 2, max: 5 },
      seller: sellers[1]._id,
      images: ['https://picsum.photos/405/405.jpg']
    },
    {
      title: 'Leather Wallet',
      description: 'Genuine leather wallet with multiple card slots and coin pocket.',
      price: 249,
      category: categories.find(c => c.name === 'Fashion')._id,
      stock: 60,
      deliveryTime: { min: 1, max: 3 },
      seller: sellers[2]._id,
      images: ['https://picsum.photos/406/406.jpg']
    },
    
    // Home & Garden
    {
      title: 'LED Desk Lamp',
      description: 'Adjustable LED desk lamp with multiple brightness levels and USB charging port.',
      price: 399,
      category: categories.find(c => c.name === 'Home & Garden')._id,
      stock: 45,
      deliveryTime: { min: 2, max: 4 },
      seller: sellers[0]._id,
      images: ['https://picsum.photos/407/407.jpg']
    },
    {
      title: 'Plant Pots Set (5 pieces)',
      description: 'Ceramic plant pots in various sizes with drainage holes, perfect for indoor plants.',
      price: 199,
      category: categories.find(c => c.name === 'Home & Garden')._id,
      stock: 90,
      deliveryTime: { min: 3, max: 6 },
      seller: sellers[2]._id,
      images: ['https://picsum.photos/408/408.jpg']
    },
    {
      title: 'Throw Pillows Set',
      description: 'Decorative throw pillows with removable covers in modern designs.',
      price: 279,
      category: categories.find(c => c.name === 'Home & Garden')._id,
      stock: 70,
      deliveryTime: { min: 2, max: 5 },
      seller: sellers[1]._id,
      images: ['https://picsum.photos/409/409.jpg']
    },
    
    // Books
    {
      title: 'Programming for Beginners',
      description: 'Comprehensive guide to learning programming with practical examples.',
      price: 349,
      category: categories.find(c => c.name === 'Books')._id,
      stock: 40,
      deliveryTime: { min: 3, max: 7 },
      seller: sellers[0]._id,
      images: ['https://picsum.photos/410/410.jpg']
    },
    {
      title: 'Egyptian History Encyclopedia',
      description: 'Complete guide to Egyptian history from ancient times to modern era.',
      price: 599,
      category: categories.find(c => c.name === 'Books')._id,
      stock: 25,
      deliveryTime: { min: 4, max: 8 },
      seller: sellers[2]._id,
      images: ['https://picsum.photos/411/411.jpg']
    },
    
    // Sports & Outdoors
    {
      title: 'Yoga Mat Premium',
      description: 'Non-slip yoga mat with carrying strap, perfect for home workouts.',
      price: 299,
      category: categories.find(c => c.name === 'Sports & Outdoors')._id,
      stock: 55,
      deliveryTime: { min: 2, max: 4 },
      seller: sellers[1]._id,
      images: ['https://picsum.photos/412/412.jpg']
    },
    {
      title: 'Resistance Bands Set',
      description: 'Set of 5 resistance bands with different tension levels for strength training.',
      price: 199,
      category: categories.find(c => c.name === 'Sports & Outdoors')._id,
      stock: 80,
      deliveryTime: { min: 1, max: 3 },
      seller: sellers[2]._id,
      images: ['https://picsum.photos/413/413.jpg']
    },
    
    // Beauty & Health
    {
      title: 'Skincare Set',
      description: 'Complete skincare routine with cleanser, toner, and moisturizer.',
      price: 799,
      category: categories.find(c => c.name === 'Beauty & Health')._id,
      stock: 35,
      deliveryTime: { min: 2, max: 5 },
      seller: sellers[1]._id,
      images: ['https://picsum.photos/414/414.jpg']
    },
    {
      title: 'Essential Oils Collection',
      description: 'Set of 6 pure essential oils for aromatherapy and relaxation.',
      price: 449,
      category: categories.find(c => c.name === 'Beauty & Health')._id,
      stock: 50,
      deliveryTime: { min: 3, max: 6 },
      seller: sellers[0]._id,
      images: ['https://picsum.photos/415/415.jpg']
    },
    
    // Office Supplies
    {
      title: 'Notebook Set (5 pieces)',
      description: 'High-quality notebooks with lined pages, perfect for note-taking.',
      price: 149,
      category: categories.find(c => c.name === 'Office Supplies')._id,
      stock: 150,
      deliveryTime: { min: 2, max: 4 },
      seller: sellers[2]._id,
      images: ['https://picsum.photos/416/416.jpg']
    },
    {
      title: 'Desk Organizer',
      description: 'Multi-compartment desk organizer to keep your workspace tidy.',
      price: 199,
      category: categories.find(c => c.name === 'Office Supplies')._id,
      stock: 65,
      deliveryTime: { min: 1, max: 3 },
      seller: sellers[0]._id,
      images: ['https://picsum.photos/417/417.jpg']
    }
  ];
  
  const createdProducts = await Product.insertMany(products);
  console.log(`   ✓ ${createdProducts.length} products created\n`);
  return createdProducts;
};

// Seed Reviews and Ratings
const seedReviewsAndRatings = async (products, buyers, orders) => {
  console.log('⭐ Seeding reviews and ratings...');
  
  const reviews = [];
  const ratings = [];
  
  // Add reviews for products in delivered orders
  // Each rating must have unique combination of (order, product, buyer)
  const reviewData = [
    {
      product: products[0],
      buyer: buyers[0],
      seller: products[0].seller,
      order: orders[0],
      rating: 5,
      comment: 'Amazing sound quality! The noise cancellation works perfectly.',
      title: 'Best headphones I\'ve ever owned'
    },
    {
      product: products[7],
      buyer: buyers[0],
      seller: products[7].seller,
      order: orders[0],
      rating: 5,
      comment: 'Beautiful lamp with great lighting options. Perfect for my desk.',
      title: 'Excellent desk lamp'
    },
    {
      product: products[1],
      buyer: buyers[1],
      seller: products[1].seller,
      order: orders[1],
      rating: 4,
      comment: 'Great product, but the battery life could be better.',
      title: 'Very good overall'
    },
    {
      product: products[4],
      buyer: buyers[2],
      seller: products[4].seller,
      order: orders[2],
      rating: 5,
      comment: 'Comfortable fabric and nice fit. Highly recommend!',
      title: 'Great quality t-shirts'
    }
  ];
  
  for (const data of reviewData) {
    // Create review
    const review = new ProductReview({
      product: data.product._id,
      user: data.buyer._id,
      rating: data.rating,
      comment: data.comment,
      title: data.title
    });
    reviews.push(review);
    
    // Create rating
    const rating = new Rating({
      product: data.product._id,
      buyer: data.buyer._id,
      seller: data.seller,
      order: data.order._id,
      rating: data.rating
    });
    ratings.push(rating);
  }
  
  await ProductReview.insertMany(reviews);
  await Rating.insertMany(ratings);
  
  console.log(`   ✓ ${reviews.length} reviews created`);
  console.log(`   ✓ ${ratings.length} ratings created\n`);
  
  return { reviews, ratings };
};

// Seed Orders
const seedOrders = async (products, buyers, sellers) => {
  console.log('📦 Seeding orders...');
  
  const calculateOrderTotals = (items) => {
    const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
    const shippingCost = 50; // Fixed shipping cost
    const taxAmount = Math.round(subtotal * 0.14); // 14% tax
    const totalAmount = subtotal + shippingCost + taxAmount;
    return { subtotal, shippingCost, taxAmount, totalAmount };
  };
  
  // Order 1
  const order1Items = [
    {
      product: products[0]._id,
      productName: products[0].title,
      seller: products[0].seller,
      quantity: 1,
      price: products[0].price,
      subtotal: products[0].price
    },
    {
      product: products[7]._id,
      productName: products[7].title,
      seller: products[7].seller,
      quantity: 1,
      price: products[7].price,
      subtotal: products[7].price
    }
  ];
  const order1Totals = calculateOrderTotals(order1Items);
  
  // Order 2
  const order2Items = [
    {
      product: products[1]._id,
      productName: products[1].title,
      seller: products[1].seller,
      quantity: 1,
      price: products[1].price,
      subtotal: products[1].price
    }
  ];
  const order2Totals = calculateOrderTotals(order2Items);
  
  // Order 3
  const order3Items = [
    {
      product: products[4]._id,
      productName: products[4].title,
      seller: products[4].seller,
      quantity: 2,
      price: products[4].price,
      subtotal: products[4].price * 2
    },
    {
      product: products[6]._id,
      productName: products[6].title,
      seller: products[6].seller,
      quantity: 1,
      price: products[6].price,
      subtotal: products[6].price
    }
  ];
  const order3Totals = calculateOrderTotals(order3Items);
  
  // Order 4
  const order4Items = [
    {
      product: products[12]._id,
      productName: products[12].title,
      seller: products[12].seller,
      quantity: 1,
      price: products[12].price,
      subtotal: products[12].price
    }
  ];
  const order4Totals = calculateOrderTotals(order4Items);
  
  const orders = [
    {
      buyer: buyers[0]._id,
      items: order1Items,
      deliveryAddress: buyers[0].addresses[0],
      paymentMethod: 'cash',
      ...order1Totals,
      status: 'delivered',
      paymentStatus: 'paid'
    },
    {
      buyer: buyers[1]._id,
      items: order2Items,
      deliveryAddress: buyers[1].addresses[0],
      paymentMethod: 'card',
      ...order2Totals,
      status: 'shipped',
      paymentStatus: 'paid'
    },
    {
      buyer: buyers[2]._id,
      items: order3Items,
      deliveryAddress: buyers[2].addresses[0],
      paymentMethod: 'cash',
      ...order3Totals,
      status: 'processing',
      paymentStatus: 'paid'
    },
    {
      buyer: buyers[0]._id,
      items: order4Items,
      deliveryAddress: buyers[0].addresses[0],
      paymentMethod: 'card',
      ...order4Totals,
      status: 'pending',
      paymentStatus: 'paid'
    }
  ];
  
  const createdOrders = [];
  for (const orderData of orders) {
    const order = new Order(orderData);
    await order.save();
    createdOrders.push(order);
  }
  
  console.log(`   ✓ ${createdOrders.length} orders created\n`);
  return createdOrders;
};

// Main seeder function
const seedDatabase = async () => {
  try {
    console.log('\n🌱 Starting database seeding...\n');
    console.log('='.repeat(50));
    
    // Connect to database
    await connectDB();
    
    // Delete all existing data
    await deleteAllData();
    
    // Seed data in order
    const locations = await seedLocations();
    const categories = await seedCategories();
    const users = await seedUsers();
    
    // Separate sellers and buyers
    const sellers = users.filter(u => u.role === 'seller');
    const buyers = users.filter(u => u.role === 'user');
    
    const products = await seedProducts(categories, sellers);
    const orders = await seedOrders(products, buyers, sellers);
    const { reviews, ratings } = await seedReviewsAndRatings(products, buyers, orders);
    
    console.log('='.repeat(50));
    console.log('\n✅ Database seeding completed successfully!\n');
    console.log('📊 Summary:');
    console.log(`   • ${locations.length} locations`);
    console.log(`   • ${categories.length} categories`);
    console.log(`   • ${users.length} users (${sellers.length} sellers, ${buyers.length} buyers)`);
    console.log(`   • ${products.length} products`);
    console.log(`   • ${reviews.length} reviews`);
    console.log(`   • ${ratings.length} ratings`);
    console.log(`   • ${orders.length} orders`);
    console.log('\n📝 Test Credentials:');
    console.log('   Admin: admin@marketplace.com / password123');
    console.log('   Seller: seller1@marketplace.com / password123');
    console.log('   Buyer: buyer1@marketplace.com / password123');
    console.log('\n');
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seeder
seedDatabase();
