# Super User Role Implementation Guide

## Overview

The marketplace application now includes a **Super User** role with complete system administration capabilities. The super user has unrestricted access to all data and can manage users, products, and system resources without any limitations.

## Features

### 🔐 Authentication
- **Single Super User Account**: Only one super user exists, configured via environment variables
- **Credentials Storage**: Username and password stored in `.env` file
- **Automatic Hashing**: Password is hashed on server startup (never stored in plain text)
- **Secure Login**: Dedicated endpoint `/api/auth/superuser` for authentication
- **JWT Token**: Issues JWT with `role=superuser` for API access

### 👥 User Management
- View all users with search and filtering
- Suspend/unsuspend any user (including admins)
- Delete user accounts
- View user details (role, status, registration date)
- Bypass all suspension checks

### 📦 Product Management
- Global product search and filtering
- Block/unblock any product
- Delete products from any seller
- View complete product details
- Moderation across all categories

### 📊 System Dashboard
- **Statistics Overview**:
  - Total users, sellers, admins, suspended accounts
  - Total products, active products, blocked products
  - Audit log count
  - System uptime
  
- **System Information**:
  - Database connection status
  - Memory usage
  - Node.js version
  - Environment configuration status

### 📋 Audit Logs
- Complete system activity logging
- Track all super user actions
- Filter by:
  - Actor type (superuser, admin, user, seller)
  - Entity type (User, Product, Order, etc.)
  - Action type
  - Date range
- View detailed action metadata
- IP address tracking

## Setup Instructions

### 1. Backend Configuration

#### Create/Update `.env` File

```bash
cd backend
cp .env.example .env
```

Edit `.env` and set super user credentials:

```env
# Super User Credentials
SUPERUSER_USERNAME=superadmin
SUPERUSER_PASSWORD=YourSecurePassword123!
```

**⚠️ Important Security Notes:**
- Use a strong, unique password (min 12 characters)
- Never commit `.env` to version control
- Change default credentials in production
- Store credentials securely (use secrets manager in production)

#### Install Dependencies (if needed)

```bash
npm install
```

#### Start Backend Server

```bash
npm run dev
```

You should see:
```
MongoDB connected
✅ Super user initialized successfully
Server running on port 4000
```

### 2. Frontend Configuration

#### Start Frontend Development Server

```bash
cd frontend
npm start
```

### 3. Access Super User Dashboard

1. Navigate to: `http://localhost:3000/superuser/login`
2. Enter credentials from `.env` file
3. Access dashboard at: `http://localhost:3000/superuser/dashboard`

## API Endpoints

### Authentication

#### Super User Login
```http
POST /api/auth/superuser
Content-Type: application/json

{
  "username": "superadmin",
  "password": "YourPassword"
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

### User Management

#### Get All Users
```http
GET /api/superuser/users?search=&role=&isSuspended=&page=1&limit=20
Authorization: Bearer {token}
```

#### Suspend User
```http
POST /api/superuser/users/:id/suspend
Authorization: Bearer {token}
Content-Type: application/json

{
  "reason": "Violation of terms of service"
}
```

#### Unsuspend User
```http
POST /api/superuser/users/:id/unsuspend
Authorization: Bearer {token}
```

#### Delete User
```http
DELETE /api/superuser/users/:id
Authorization: Bearer {token}
```

### Product Management

#### Get All Products
```http
GET /api/superuser/products?search=&category=&isActive=&seller=&page=1&limit=20
Authorization: Bearer {token}
```

#### Block/Unblock Product
```http
PATCH /api/superuser/products/:id/toggle-active
Authorization: Bearer {token}
```

#### Delete Product
```http
DELETE /api/superuser/products/:id
Authorization: Bearer {token}
```

### System & Audit

#### Get System Statistics
```http
GET /api/superuser/system/stats
Authorization: Bearer {token}
```

#### Get Audit Logs
```http
GET /api/superuser/audit-logs?actorType=&entityType=&action=&startDate=&endDate=&page=1&limit=50
Authorization: Bearer {token}
```

#### Get Recent Activity
```http
GET /api/superuser/system/activity
Authorization: Bearer {token}
```

## Security Features

### 🔒 Access Control
- **Token-based authentication**: All endpoints require valid JWT with `role=superuser`
- **Middleware protection**: `requireSuperUser` middleware validates super user access
- **Suspension bypass**: Super user is immune to account suspension

### 📝 Audit Trail
- All super user actions are logged to `AuditLog` collection
- Logs include:
  - Actor information (actorType: 'superuser')
  - Action performed
  - Entity affected
  - Timestamp and IP address
  - Detailed metadata

### 🔐 Credential Management
- Passwords hashed with bcrypt (10 salt rounds)
- Credentials loaded once on server startup
- No plain text storage
- Password changes require server restart

## Frontend Features

### Dashboard Tabs

1. **Overview**
   - System statistics cards
   - Health indicators
   - Quick metrics

2. **Users**
   - Searchable user table
   - Suspend/unsuspend actions
   - Delete functionality
   - Role and status badges

3. **Products**
   - Searchable product table
   - Block/unblock controls
   - Delete functionality
   - Seller information

4. **Audit Logs**
   - Chronological activity feed
   - Action categorization
   - Detailed metadata display

### UI/UX Design
- **Tailwind CSS**: Modern, responsive design
- **Color Scheme**: Purple/indigo gradient theme
- **Notifications**: Toast notifications for actions
- **Loading States**: Spinners during data fetch
- **Confirmation Dialogs**: Confirm destructive actions

## Database Schema

### AuditLog Model
```javascript
{
  actorId: ObjectId | null,        // null for superuser
  actorType: String,                // 'superuser', 'admin', 'user', 'seller'
  actorEmail: String,               // Email or username
  action: String,                   // Action name (e.g., 'USER_SUSPENDED')
  entityType: String,               // Entity affected (e.g., 'User', 'Product')
  entityId: ObjectId | null,        // ID of affected entity
  details: Mixed,                   // Additional metadata
  ipAddress: String,                // Request IP
  timestamp: Date                   // Action timestamp
}
```

### User Model Updates
```javascript
{
  // ... existing fields ...
  isSuspended: Boolean,             // Suspension status
  suspensionReason: String,         // Reason for suspension
  suspendedAt: Date,                // Suspension timestamp
  suspendedBy: ObjectId             // Who suspended (null for superuser)
}
```

## Troubleshooting

### Super User Not Initialized
**Symptom:** Error message on server start
**Solution:** 
1. Check `.env` file exists in backend directory
2. Verify `SUPERUSER_USERNAME` and `SUPERUSER_PASSWORD` are set
3. Restart server

### Login Failed
**Symptom:** 401 Unauthorized
**Solution:**
1. Verify credentials match `.env` exactly
2. Check server logs for initialization message
3. Ensure server was restarted after changing `.env`

### Token Expired
**Symptom:** 401 Token expired error
**Solution:**
1. Logout and login again
2. Tokens expire after 30 days (configurable in JWT_SECRET)

### Cannot Access Dashboard
**Symptom:** Redirect to login
**Solution:**
1. Ensure you're logged in as superuser
2. Check browser console for errors
3. Verify token is stored in localStorage

## Production Deployment

### Security Checklist
- [ ] Change default super user credentials
- [ ] Use strong password (16+ characters, mixed case, numbers, symbols)
- [ ] Set secure `JWT_SECRET` (64+ character random string)
- [ ] Enable HTTPS for all endpoints
- [ ] Configure CORS properly
- [ ] Use environment variable secrets manager (AWS Secrets Manager, HashiCorp Vault, etc.)
- [ ] Enable rate limiting on auth endpoints
- [ ] Set up IP whitelisting for super user access
- [ ] Enable audit log monitoring/alerts
- [ ] Regular backup of audit logs

### Environment Variables
```env
# Production Example
SUPERUSER_USERNAME=prod_superadmin_$(openssl rand -hex 4)
SUPERUSER_PASSWORD=$(openssl rand -base64 32)
JWT_SECRET=$(openssl rand -base64 64)
```

## Password Rotation

To change super user password:
1. Update `SUPERUSER_PASSWORD` in `.env`
2. Restart the server
3. Old tokens remain valid until expiry
4. New logins require new password

## Limitations & Design Decisions

1. **Single Super User**: Only one super user account exists (by design)
2. **No UI Password Change**: Password changes require editing `.env` and restarting server
3. **Token Persistence**: Changing password doesn't invalidate existing tokens (they expire naturally)
4. **No Super User Registration**: Cannot create super user via API/UI
5. **Audit Actor ID**: Super user actions have `actorId: null` in audit logs

## Future Enhancements

Potential features for future versions:
- Multi-factor authentication for super user
- Dynamic password rotation without restart
- Real-time activity dashboard
- Advanced analytics and reporting
- Bulk operations on users/products
- Export audit logs to CSV/JSON
- Email notifications for critical actions
- IP-based access restrictions
- Session management (force logout)
- Advanced search with filters

## Support

For issues or questions:
1. Check server logs for error messages
2. Verify `.env` configuration
3. Review audit logs for failed attempts
4. Ensure all dependencies are installed

## License

This implementation follows the same license as the main project.
