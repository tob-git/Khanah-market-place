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
  "phone": "+201234567890",
  "addresses": [
    {
      "governorate": "Cairo",
      "city": "Nasr City",
      "street": "123 Main St",
      "building": "Building 5",
      "apartment": "Apt 10"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "buyer",
      "phone": "+201234567890",
      "addresses": [...]
    },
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
    "user": {
      "_id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "buyer"
    },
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
    "phone": "+201234567890",
    "addresses": [...],
    "isSuspended": false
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
  "name": "John Smith",
  "phone": "+201234567891",
  "addresses": [...]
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

### Create Super User
```http
POST /api/auth/superuser
```

**Request Body:**
```json
{
  "name": "Super Admin",
  "email": "admin@khanah.com",
  "password": "superpassword123"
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
  "images": ["image_url_1", "image_url_2"],
  "tags": ["electronics", "apple"],
  "deliveryTime": {
    "min": 2,
    "max": 5
  },
  "location": {
    "governorate": "Cairo",
    "city": "Nasr City"
  }
}
```

### Get All Products
```http
GET /api/products?page=1&limit=10&search=iphone&category=category_id&minPrice=100&maxPrice=1000&sort=price_asc
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `search`: Search term
- `category`: Category ID filter
- `minPrice`: Minimum price filter
- `maxPrice`: Maximum price filter
- `sort`: Sort options (price_asc, price_desc, newest)

### Get Seller Products
```http
GET /api/products/seller
Authorization: Bearer <token> (Seller only)
```

### Get Product by ID
```http
GET /api/products/:id
```

### Get Products by Category
```http
GET /api/products/category/:categoryId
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
      "product": "product_id",
      "quantity": 2
    }
  ],
  "shippingAddress": {
    "governorate": "Cairo",
    "city": "Nasr City",
    "street": "123 Main St",
    "building": "Building 5",
    "apartment": "Apt 10"
  }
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
  "status": "shipped"
}
```

**Valid Statuses:** pending, confirmed, shipped, delivered, cancelled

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

### Get All Categories (Super User)
```http
GET /api/categories
Authorization: Bearer <token> (Super User only)
```

### Create Category (Super User)
```http
POST /api/categories
Authorization: Bearer <token> (Super User only)
```

**Request Body:**
```json
{
  "name": "Electronics",
  "description": "Electronic devices and gadgets",
  "icon": "📱"
}
```

### Update Category (Super User)
```http
PUT /api/categories/:id
Authorization: Bearer <token> (Super User only)
```

### Toggle Category Active Status (Super User)
```http
PATCH /api/categories/:id/toggle-active
Authorization: Bearer <token> (Super User only)
```

### Delete Category (Super User)
```http
DELETE /api/categories/:id
Authorization: Bearer <token> (Super User only)
```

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
  "order": "order_id",
  "seller": "seller_id",
  "rating": 5,
  "comment": "Excellent service!"
}
```

### Get Ratings by Order
```http
GET /api/ratings/order/:orderId
Authorization: Bearer <token>
```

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

---

## Review Endpoints

### Get Product Reviews
```http
GET /api/reviews/product/:productId
```

### Create Product Review
```http
POST /api/reviews/product/:productId
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "rating": 5,
  "comment": "Great product!",
  "order": "order_id"
}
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

### Get Product Review Summary
```http
GET /api/reviews/product/:productId/summary
```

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
  "content": "When will this be shipped?",
  "order": "order_id"
}
```

### Update Comment
```http
PUT /api/comments/:commentId
Authorization: Bearer <token>
```

### Delete Comment
```http
DELETE /api/comments/:commentId
Authorization: Bearer <token>
```

### Get Product Comment Summary
```http
GET /api/comments/product/:productId/summary
```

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
  "targetUser": "user_id",
  "order": "order_id",
  "reason": "inappropriate_behavior",
  "description": "User was rude and unprofessional"
}
```

**Valid Reasons:** inappropriate_behavior, scam_attempt, fake_product, delivery_issue, other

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
  "data": [
    {
      "_id": "location_id",
      "governorate": "Cairo",
      "cities": ["Nasr City", "Heliopolis", "Maadi"],
      "isActive": true
    }
  ]
}
```

### Get Cities by Governorate
```http
GET /api/locations/:governorate
```

---

## Super User Endpoints

### Get All Users
```http
GET /api/superuser/users
Authorization: Bearer <token> (Super User only)
```

### Suspend User
```http
POST /api/superuser/users/:id/suspend
Authorization: Bearer <token> (Super User only)
```

**Request Body:**
```json
{
  "reason": "Violation of terms",
  "duration": 7
}
```

### Unsuspend User
```http
POST /api/superuser/users/:id/unsuspend
Authorization: Bearer <token> (Super User only)
```

### Delete User
```http
DELETE /api/superuser/users/:id
Authorization: Bearer <token> (Super User only)
```

### Get All Products
```http
GET /api/superuser/products
Authorization: Bearer <token> (Super User only)
```

### Toggle Product Active Status
```http
PATCH /api/superuser/products/:id/toggle-active
Authorization: Bearer <token> (Super User only)
```

### Delete Product
```http
DELETE /api/superuser/products/:id
Authorization: Bearer <token> (Super User only)
```

### Get Audit Logs
```http
GET /api/superuser/audit-logs
Authorization: Bearer <token> (Super User only)
```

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
    "totalUsers": 150,
    "totalProducts": 500,
    "totalOrders": 200,
    "totalRevenue": 25000,
    "activeUsers": 120,
    "activeProducts": 450
  }
}
```

### Get System Activity
```http
GET /api/superuser/system/activity
Authorization: Bearer <token> (Super User only)
```

### Get Locations (Super User)
```http
GET /api/superuser/locations
Authorization: Bearer <token> (Super User only)
```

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

## Health Check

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