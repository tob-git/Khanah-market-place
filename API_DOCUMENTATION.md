# KHANAH Online Marketplace API Documentation

## Overview

KHANAH is a comprehensive online marketplace API built with Node.js, Express.js, and MongoDB. The API provides functionality for user authentication, product management, order processing, reviews, ratings, comments, and administrative features.

**Base URL:** `http://localhost:5000/api`

**Authentication:** JWT Bearer tokens required for protected routes

---

## Authentication Endpoints

### Register User
```http
POST /api/auth/register
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "user"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "_id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "createdAt": "2025-12-14T...",
    "token": "jwt_token_here"
  }
}
```

### Login User
```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "_id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "createdAt": "2025-12-14T...",
    "token": "jwt_token_here"
  }
}
```

### Get User Profile
```http
GET /api/auth/profile
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "addresses": [],
    "serviceAreas": [],
    "createdAt": "2025-12-14T..."
  }
}
```

### Update User Profile
```http
PUT /api/auth/profile
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "addresses": [
    {
      "governorate": "Cairo",
      "city": "Nasr City",
      "street": "123 Main St",
      "building": "Building 5",
      "apartment": "Apt 10"
    }
  ],
  "serviceAreas": [
    {
      "governorate": "Cairo",
      "cities": ["Nasr City", "Heliopolis"]
    }
  ]
}
```

### Logout User
```http
POST /api/auth/logout
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

### Super User Login
```http
POST /api/auth/superuser
```

**Request Body:**
```json
{
  "username": "superadmin",
  "password": "superpassword123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Super user login successful",
  "data": {
    "username": "superadmin",
    "role": "superuser",
    "token": "jwt_token_here"
  }
}
```

---

## Product Endpoints

### Create Product
```http
POST /api/products
Authorization: Bearer <token> (Seller only)
```

**Request Body:**
```json
{
  "title": "iPhone 15 Pro",
  "description": "Latest iPhone model",
  "price": 999.99,
  "category": "category_id",
  "stock": 10,
  "images": ["image_url_1", "image_url_2"],
  "tags": ["electronics", "apple"],
  "deliveryTime": {
    "min": 2,
    "max": 5
  }
}
```

### Get All Products
```http
GET /api/products?page=1&limit=20&search=iphone&category=category_id&minPrice=100&maxPrice=1000
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20)
- `search`: Search term (searches in title, description, and tags)
- `category`: Category ID filter
- `minPrice`: Minimum price filter
- `maxPrice`: Maximum price filter

**Note:** Products are sorted by creation date (newest first). Only active products are returned.

### Get Seller Products
```http
GET /api/products/seller
Authorization: Bearer <token> (Seller only)
```

### Get Product by ID
```http
GET /api/products/:id
```



### Update Product
```http
PUT /api/products/:id
Authorization: Bearer <token> (Seller only)
```

### Delete Product
```http
DELETE /api/products/:id
Authorization: Bearer <token> (Seller only)
```

---

## Order Endpoints

### Create Order
```http
POST /api/orders
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "items": [
    {
      "productId": "product_id",
      "quantity": 2
    }
  ],
  "deliveryAddress": {
    "fullName": "John Doe",
    "phone": "+201234567890",
    "governorate": "Cairo",
    "city": "Nasr City",
    "street": "123 Main St",
    "building": "Building 5",
    "apartment": "Apt 10"
  },
  "paymentMethod": "cash",
  "subtotal": 100.00,
  "shippingCost": 10.00,
  "taxAmount": 5.00,
  "totalAmount": 115.00,
  "notes": "Please call before delivery"
}
```

### Get Buyer Orders
```http
GET /api/orders/buyer
Authorization: Bearer <token>
```

### Get Seller Orders
```http
GET /api/orders/seller
Authorization: Bearer <token> (Seller only)
```

### Get Order by ID
```http
GET /api/orders/:id
Authorization: Bearer <token>
```

### Update Order Status
```http
PATCH /api/orders/:id/status
Authorization: Bearer <token> (Seller only)
```

**Request Body:**
```json
{
  "status": "shipped",
  "note": "Order dispatched via courier"
}
```

**Valid Statuses:** pending, confirmed, shipped, delivered, cancelled

**Note:** Only sellers can update order status. Buyers can cancel orders using the cancel endpoint.

### Cancel Order
```http
PATCH /api/orders/:id/cancel
Authorization: Bearer <token>
```

---

## Category Endpoints

### Get Active Categories
```http
GET /api/categories/active
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "category_id",
      "name": "Electronics",
      "description": "Electronic devices and gadgets"
    }
  ]
}
```

**Note:** This is a public endpoint that returns only active categories for product creation.

### Get All Categories (Super User)
```http
GET /api/categories?search=electronics&isActive=true&page=1&limit=20
Authorization: Bearer <token> (Super User only)
```

**Query Parameters:**
- `search`: Search term (searches in name and description)
- `isActive`: Filter by active status (true/false)
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20)

### Create Category (Super User)
```http
POST /api/categories
Authorization: Bearer <token> (Super User only)
```

**Request Body:**
```json
{
  "name": "Electronics",
  "description": "Electronic devices and gadgets"
}
```

**Note:** Name must be between 2-50 characters and unique. Description is optional (max 200 characters).

### Update Category (Super User)
```http
PUT /api/categories/:id
Authorization: Bearer <token> (Super User only)
```

**Request Body:**
```json
{
  "name": "Updated Category Name",
  "description": "Updated description"
}
```

### Toggle Category Active Status (Super User)
```http
PATCH /api/categories/:id/toggle-active
Authorization: Bearer <token> (Super User only)
```

**Note:** Suspending a category will also block all products within that category. Unsuspending will unblock them.

### Delete Category (Super User)
```http
DELETE /api/categories/:id
Authorization: Bearer <token> (Super User only)
```

**Note:** Cannot delete a category that has products. Remove or reassign products first.

---

## Rating Endpoints

### Create Rating
```http
POST /api/ratings
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "orderId": "order_id",
  "productId": "product_id",
  "rating": 5
}
```

**Note:** Rating must be between 1 and 5. Order must be delivered to rate products.
```

### Get Ratings by Order
```http
GET /api/ratings/order/:orderId
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "count": 2,
  "averageRating": 4.5,
  "data": [
    {
      "_id": "rating_id",
      "rating": 5,
      "buyer": { "_id": "buyer_id", "name": "John Doe" },
      "seller": { "_id": "seller_id", "name": "Jane Smith" },
      "product": { "_id": "product_id", "name": "Product Name" },
      "createdAt": "2025-12-14T..."
    }
  ]
}
```

**Note:** Only buyers and sellers participating in the order can view ratings.

### Get Seller Average Rating
```http
GET /api/ratings/seller/:sellerId/average
```

**Response:**
```json
{
  "success": true,
  "data": {
    "averageRating": 4.5,
    "totalRatings": 10
  }
}
```

### Get Product Average Rating
```http
GET /api/ratings/product/:productId/average
```

**Response:**
```json
{
  "success": true,
  "averageRating": 4.7,
  "totalRatings": 23
}
```

---

## Review Endpoints

### Get Product Reviews
```http
GET /api/reviews/product/:productId?page=1&limit=10&sort=newest
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `sort`: Sort options - newest, oldest, highest, lowest, helpful (default: newest)

**Response:**
```json
{
  "success": true,
  "data": {
    "reviews": [
      {
        "_id": "review_id",
        "title": "Excellent Product!",
        "comment": "Great product...",
        "user": { "_id": "user_id", "name": "John Doe" },
        "isVerifiedPurchase": true,
        "helpfulVotes": 5,
        "createdAt": "2025-12-14T..."
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 3,
      "totalReviews": 25,
      "hasNext": true,
      "hasPrev": false
    },
    "stats": {
      "averageRating": 4.5,
      "totalReviews": 25,
      "ratingDistribution": {
        "5": 15,
        "4": 7,
        "3": 2,
        "2": 1,
        "1": 0
      }
    }
  }
}
```

**Note:** Only visible and approved reviews are returned.

### Create Product Review
```http
POST /api/reviews/product/:productId
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "title": "Excellent Product!",
  "comment": "Great product! Really satisfied with the quality and delivery time."
}
```

**Note:** 
- Title is required (max 100 characters)
- Comment is required (10-1000 characters)
- User can only review a product once
- System automatically detects if user purchased the product
```

### Update Review
```http
PUT /api/reviews/:reviewId
Authorization: Bearer <token>
```

### Delete Review
```http
DELETE /api/reviews/:reviewId
Authorization: Bearer <token>
```

**Note:** This is a soft delete - the review is hidden but not permanently removed from the database.

### Get Product Review Summary (AI-Generated)
```http
GET /api/reviews/product/:productId/summary
```

**Response:**
```json
{
  "success": true,
  "data": {
    "summary": "AI-generated summary of all reviews",
    "sentiment": "positive",
    "positivePoints": ["Quality", "Fast delivery"],
    "concerns": ["Price"],
    "recommendation": "Highly recommended product",
    "totalReviews": 25
  }
}

---

## Comment Endpoints

### Get Order Comments
```http
GET /api/comments/order/:orderId
Authorization: Bearer <token>
```

### Create Order Comment
```http
POST /api/comments/order/:orderId
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "content": "When will this be shipped?"
}
```

**Note:** Only buyers and sellers participating in the order can add comments. Content must be between 1 and 1000 characters.
```

### Update Comment
```http
PUT /api/comments/:commentId
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "content": "Updated comment content"
}
```

**Note:** Only the comment author can update their own comments.

### Delete Comment
```http
DELETE /api/comments/:commentId
Authorization: Bearer <token>
```

**Note:** This is a soft delete - the comment is hidden but not permanently removed from the database. Only the comment author can delete their own comments.

### Get Product Comment Summary (AI-Generated)
```http
GET /api/comments/product/:productId/summary
```

**Response:**
```json
{
  "success": true,
  "data": {
    "summary": "AI-generated summary of customer feedback",
    "sentiment": "positive",
    "positivePoints": ["Good communication", "Fast response"],
    "concerns": ["Delayed shipping"],
    "recommendation": "Reliable seller",
    "totalComments": 15
  }
}

---

## Flag Endpoints

### Create Flag
```http
POST /api/flags
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "orderId": "order_id",
  "flaggedUserId": "user_id",
  "reason": "Seller was unresponsive and failed to ship the product on time"
}
```

**Note:** 
- Buyers can only flag sellers in orders with status other than 'pending'
- Sellers can only flag buyers in orders with status 'delivered'
- Reason must be between 10 and 500 characters

### Get My Flags
```http
GET /api/flags/my-flags
Authorization: Bearer <token>
```

### Get Received Flags
```http
GET /api/flags/received
Authorization: Bearer <token>
```

### Get Order Flags
```http
GET /api/flags/order/:orderId
Authorization: Bearer <token>
```

### Get User Flag Count
```http
GET /api/flags/user/:userId/count
```

---

## Location Endpoints

### Get All Locations
```http
GET /api/locations
```

**Response:**
```json
{
  "success": true,
  "data": {
    "Cairo": ["Nasr City", "Heliopolis", "Maadi", "New Cairo"],
    "Alexandria": ["Alexandria City", "Borg El Arab"],
    "Giza": ["6th of October", "Sheikh Zayed", "Dokki"]
  }
}
```

**Note:** This is a public endpoint that returns only active locations. Data is transformed into governorate: [cities] format for easy frontend consumption.
```

### Get Cities by Governorate
```http
GET /api/locations/:governorate
```

**Response:**
```json
{
  "success": true,
  "data": {
    "governorate": "Cairo",
    "cities": ["Nasr City", "Heliopolis", "Maadi", "New Cairo"]
  }
}
```

**Note:** Governorate name is case-insensitive. Returns 404 if governorate not found or inactive.

---

## Super User Endpoints

### Get All Users
```http
GET /api/superuser/users?search=john&role=seller&isSuspended=false&page=1&limit=20
Authorization: Bearer <token> (Super User only)
```

**Query Parameters:**
- `search`: Search term (searches in name and email)
- `role`: Filter by role (user, seller, admin)
- `isSuspended`: Filter by suspension status (true/false)
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "seller",
      "isSuspended": false,
      "addresses": [],
      "serviceAreas": [],
      "createdAt": "2025-12-14T..."
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "pages": 8
  }
}

### Suspend User
```http
POST /api/superuser/users/:id/suspend
Authorization: Bearer <token> (Super User only)
```

**Request Body:**
```json
{
  "reason": "Violation of terms"
}
```

**Note:** 
- Suspending a seller will automatically block all their products
- Reason is required and will be stored for record-keeping
- Creates an audit log entry
```

### Unsuspend User
```http
POST /api/superuser/users/:id/unsuspend
Authorization: Bearer <token> (Super User only)
```

**Note:** 
- Unsuspending a seller will automatically unblock all their products
- Creates an audit log entry
- Returns 400 if user is not currently suspended

### Delete User
```http
DELETE /api/superuser/users/:id
Authorization: Bearer <token> (Super User only)
```

**Note:** 
- Permanently deletes the user account
- Consider suspending instead for reversible action
- Creates an audit log entry

### Get All Products
```http
GET /api/superuser/products?search=iphone&isActive=true&page=1&limit=20
Authorization: Bearer <token> (Super User only)
```

**Query Parameters:**
- `search`: Search term (searches in title and description)
- `isActive`: Filter by active status (true/false)
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20)

### Toggle Product Active Status (Super User)
```http
PATCH /api/superuser/products/:id/toggle-active
Authorization: Bearer <token> (Super User only)
```

**Note:** This allows super user to block/unblock products. Blocked products won't be visible to the public.

### Delete Product (Super User)
```http
DELETE /api/superuser/products/:id
Authorization: Bearer <token> (Super User only)
```

**Note:** This permanently deletes the product. Consider toggling active status instead for reversible action.

### Get Audit Logs
```http
GET /api/superuser/audit-logs?actorType=superuser&entityType=User&action=USER_SUSPENDED&startDate=2025-01-01&endDate=2025-12-31&page=1&limit=50
Authorization: Bearer <token> (Super User only)
```

**Query Parameters:**
- `actorType`: Filter by actor type (superuser, user, seller)
- `entityType`: Filter by entity type (User, Product, Category, Location)
- `action`: Filter by action type (USER_SUSPENDED, PRODUCT_DELETED, etc.)
- `startDate`: Filter logs from this date (ISO format)
- `endDate`: Filter logs until this date (ISO format)
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 50)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "log_id",
      "actorType": "superuser",
      "actorEmail": "superadmin",
      "action": "USER_SUSPENDED",
      "entityType": "User",
      "entityId": "user_id",
      "details": {
        "reason": "Violation of terms"
      },
      "timestamp": "2025-12-14T...",
      "ipAddress": "192.168.1.1"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 125,
    "pages": 3
  }
}

### Get System Statistics
```http
GET /api/superuser/system/stats
Authorization: Bearer <token> (Super User only)
```

**Response:**
```json
{
  "success": true,
  "data": {
    "users": {
      "total": 150,
      "sellers": 45,
      "admins": 5,
      "suspended": 10,
      "buyers": 100
    },
    "products": {
      "total": 500,
      "active": 450,
      "blocked": 50
    },
    "categories": {
      "total": 20,
      "active": 18,
      "suspended": 2
    },
    "auditLogs": {
      "total": 1234
    },
    "system": {
      "uptime": "5h 23m",
      "uptimeSeconds": 19380,
      "database": {
        "status": "connected",
        "name": "marketplace"
      },
      "environment": {
        "nodeVersion": "v18.0.0",
        "platform": "linux",
        "mongoUri": "configured",
        "jwtSecret": "configured",
        "superuserConfigured": true
      },
      "memoryUsage": {
        "heapUsed": "45MB",
        "heapTotal": "78MB"
      }
    }
  }
}
```

### Get System Activity
```http
GET /api/superuser/system/activity
Authorization: Bearer <token> (Super User only)
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "log_id",
      "actorType": "superuser",
      "actorEmail": "superadmin",
      "action": "USER_SUSPENDED",
      "entityType": "User",
      "entityId": "user_id",
      "details": {
        "reason": "Violation of terms",
        "userEmail": "user@example.com",
        "userName": "John Doe"
      },
      "timestamp": "2025-12-14T...",
      "ipAddress": "192.168.1.1"
    }
  ]
}
```

**Note:** Returns the 20 most recent audit log entries.

### Get Locations (Super User)
```http
GET /api/superuser/locations?search=cairo&isActive=true
Authorization: Bearer <token> (Super User only)
```

**Query Parameters:**
- `search`: Search term (searches governorate names)
- `isActive`: Filter by active status (true/false)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "location_id",
      "governorate": "Cairo",
      "cities": ["Nasr City", "Heliopolis", "Maadi"],
      "isActive": true,
      "createdAt": "2025-12-14T...",
      "updatedAt": "2025-12-14T..."
    }
  ]
}
```

**Note:** Returns full location objects including inactive ones, unlike the public endpoint.

### Create Location (Super User)
```http
POST /api/superuser/locations
Authorization: Bearer <token> (Super User only)
```

**Request Body:**
```json
{
  "governorate": "Alexandria",
  "cities": ["Alexandria City", "Borg El Arab"]
}
```

### Update Location (Super User)
```http
PUT /api/superuser/locations/:id
Authorization: Bearer <token> (Super User only)
```

**Request Body:**
```json
{
  "governorate": "Alexandria",
  "cities": ["Alexandria City", "Borg El Arab", "New City"],
  "isActive": true
}
```

### Add City to Location (Super User)
```http
POST /api/superuser/locations/:id/cities
Authorization: Bearer <token> (Super User only)
```

**Request Body:**
```json
{
  "city": "New City"
}
```

### Delete City from Location (Super User)
```http
DELETE /api/superuser/locations/:id/cities/:cityName
Authorization: Bearer <token> (Super User only)
```

### Delete Location (Super User)
```http
DELETE /api/superuser/locations/:id
Authorization: Bearer <token> (Super User only)
```

---

## Root & Health Check Endpoints

### Root Endpoint
```http
GET /
```

**Response:**
```json
{
  "message": "Welcome to the Marketplace API",
  "status": "running"
}
```

### API Health Check
```http
GET /api/health
```

**Response:**
```json
{
  "message": "API is healthy",
  "timestamp": "2025-12-06T12:00:00.000Z",
  "status": "ok"
}
```

---

## Error Response Format

All API endpoints return errors in the following format:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error information"
}
```

## Common HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `422` - Validation Error
- `500` - Internal Server Error

## Authentication

Include the JWT token in the Authorization header for protected routes:

```
Authorization: Bearer <your_jwt_token>
```

## Rate Limiting

The API implements rate limiting to prevent abuse. Please respect reasonable request frequencies.

## Data Validation

All endpoints validate input data. Required fields and data types are enforced. Refer to the request body examples for proper data formats.

---

## Support

For API support or questions, please contact the development team.