# Database Seeder

This script deletes all existing data from your MongoDB database and populates it with seed data for testing and development.

## Usage

From the backend directory, run:

```bash
npm run seed
```

Or directly:

```bash
node scripts/seedDatabase.js
```

## What It Does

1. **Deletes All Data**: Drops all collections to ensure a clean slate (including removing old indexes)
2. **Seeds Data** in the following order:
   - 8 Locations (Egyptian governorates with cities)
   - 10 Categories (Electronics, Fashion, Home & Garden, etc.)
   - 7 Users (1 admin, 3 sellers, 3 buyers)
   - 18 Products (across various categories)
   - 4 Orders (with different statuses)
   - 4 Product Reviews
   - 4 Ratings

## Test Accounts

After seeding, you can login with these accounts:

### Admin Account
- **Email**: admin@marketplace.com
- **Password**: password123
- **Role**: Admin

### Seller Accounts
1. **Email**: seller1@marketplace.com
   - **Password**: password123
   - **Role**: Seller
   - **Service Areas**: Cairo (Nasr City, Heliopolis, New Cairo), Giza (Dokki, Mohandessin, 6th of October)

2. **Email**: seller2@marketplace.com
   - **Password**: password123
   - **Role**: Seller
   - **Service Areas**: Alexandria (Sidi Gaber, Sporting, Stanley), Cairo (Maadi, Zamalek)

3. **Email**: seller3@marketplace.com
   - **Password**: password123
   - **Role**: Seller
   - **Service Areas**: Giza (Haram, Faisal, Sheikh Zayed), Cairo (Downtown, 6th of October)

### Buyer Accounts
1. **Email**: buyer1@marketplace.com
   - **Password**: password123
   - **Role**: User/Buyer

2. **Email**: buyer2@marketplace.com
   - **Password**: password123
   - **Role**: User/Buyer

3. **Email**: buyer3@marketplace.com
   - **Password**: password123
   - **Role**: User/Buyer

## Seeded Data Details

### Categories
- Electronics
- Fashion
- Home & Garden
- Books
- Sports & Outdoors
- Toys & Games
- Beauty & Health
- Automotive
- Food & Beverages
- Office Supplies

### Products
18 products distributed across categories including:
- Wireless Bluetooth Headphones
- Smart Watch Pro
- Laptop Stand
- Cotton T-Shirt Pack
- Denim Jeans
- LED Desk Lamp
- Yoga Mat
- And more...

### Orders
4 sample orders with different statuses:
- Order 1: Delivered (2 items)
- Order 2: Shipped (1 item)
- Order 3: Processing (2 items)
- Order 4: Pending (1 item)

### Reviews & Ratings
4 product reviews with ratings from buyers who have received their orders.

## Important Notes

⚠️ **WARNING**: This script will **DELETE ALL DATA** in your database before seeding. Make sure you're running this on a development/test database, not production!

## Environment Requirements

Make sure your `.env` file in the backend directory contains:
```
MONGODB_URI=your_mongodb_connection_string
```

## Troubleshooting

If you encounter errors:
1. Make sure MongoDB is running
2. Check your `.env` file has the correct `MONGODB_URI`
3. Ensure you're running the command from the `backend` directory
4. Check that all dependencies are installed with `npm install`
