# Online Marketplace - MERN Stack

A full-stack online marketplace application built with MongoDB, Express.js, React, and Node.js featuring user authentication, role-based access, and comprehensive super user administration.

## 🌟 Features

- **User Authentication**: Secure registration and login with JWT
- **Role-Based Access**: Users, Sellers, Admins, and Super User roles
- **Product Management**: Create, read, update, and delete products
- **Super User Dashboard**: Comprehensive system administration interface
- **Audit Logging**: Complete activity tracking for compliance
- **User Management**: Suspend, unsuspend, and manage all users
- **System Monitoring**: Real-time system statistics and health checks

## Project Structure

```
├── backend/                 # Express.js server
│   ├── config/             # Database configuration
│   ├── middleware/         # Authentication middleware
│   ├── models/             # MongoDB models (User, Product, AuditLog)
│   ├── routes/             # API routes (auth, products, superuser)
│   ├── utils/              # Utility functions (superuser management)
│   ├── server.js           # Main server file
│   └── package.json        # Backend dependencies
├── frontend/               # React application
│   ├── public/             # Static files
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── context/        # React context for state management
│   │   ├── pages/          # Page components (including SuperUser pages)
│   │   ├── services/       # API service functions
│   │   └── App.js          # Main app component
│   └── package.json        # Frontend dependencies
├── SUPERUSER_GUIDE.md      # Comprehensive super user documentation
└── setup-superuser.sh      # Interactive setup script

```

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn package manager

## Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd online-marketplace
```

### 2. Install Backend Dependencies
```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies
```bash
cd ../frontend
npm install
```
Or you can also just run the following command from the parent folder:
```bash
npm run install-all
```
### 4. Environment Setup

#### Option 1: Interactive Setup (Recommended)
Run the setup script:
```bash
chmod +x setup-superuser.sh
./setup-superuser.sh
```

#### Option 2: Manual Setup
Create a `.env` file in the backend directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/marketplace
JWT_SECRET=your_jwt_secret_key_here_change_this_in_production

# Super User Credentials
SUPERUSER_USERNAME=superadmin
SUPERUSER_PASSWORD=YourSecurePassword123!
```

**⚠️ Security Note**: Change these credentials in production!

## Running the Application

### 1. Start MongoDB
Make sure MongoDB is running on your system.

### 2. Start the Backend Server
```bash
cd backend
npm run dev
```
The server will run on http://localhost:5000

You should see:
```
MongoDB connected
✅ Super user initialized successfully
Server running on port 5000
```

### 3. Start the Frontend Development Server
```bash
cd frontend
npm start
```
The React app will run on http://localhost:3000

you can also just run the following command from the root:
```bash
npm run dev
```

## 🔐 Super User Access

The super user has complete system administration access:

### Access Super User Dashboard
1. Navigate to: `http://localhost:3000/superuser/login`
2. Enter credentials from `.env` file
3. Access dashboard with full admin capabilities

### Super User Capabilities
- **User Management**: View, suspend, unsuspend, and delete users
- **Product Management**: Block, unblock, and delete products globally
- **System Monitoring**: Real-time statistics and health checks
- **Audit Logs**: Complete activity history with filtering
- **Override Powers**: Bypass all restrictions and suspensions

📖 **For detailed super user documentation**, see [SUPERUSER_GUIDE.md](./SUPERUSER_GUIDE.md)

## Technologies Used

### Backend
- **Express.js** - Web framework for Node.js
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT authentication
- **express-validator** - Input validation
- **cors** - Cross-origin resource sharing

### Frontend
- **React** - JavaScript library for building user interfaces
- **React Router** - Client-side routing
- **Context API** - State management
- **Axios** - HTTP client for API requests
- **Tailwind CSS** - Utility-first CSS framework

## API Routes

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/superuser` - Super user login
- `GET /api/auth/profile` - Get user profile
- `POST /api/auth/logout` - Logout

### Products
- `GET /api/products` - Get all products
- `POST /api/products` - Create product (sellers only)
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Super User (Requires super user token)
- `GET /api/superuser/users` - Get all users
- `POST /api/superuser/users/:id/suspend` - Suspend user
- `POST /api/superuser/users/:id/unsuspend` - Unsuspend user
- `DELETE /api/superuser/users/:id` - Delete user
- `GET /api/superuser/products` - Get all products
- `PATCH /api/superuser/products/:id/toggle-active` - Block/unblock product
- `DELETE /api/superuser/products/:id` - Delete product
- `GET /api/superuser/audit-logs` - Get audit logs
- `GET /api/superuser/system/stats` - Get system statistics
- `GET /api/superuser/system/activity` - Get recent activity

## Development Scripts

### Backend
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon

### Frontend
- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests