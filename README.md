# Online Marketplace - MERN Stack

A full-stack online marketplace application built with MongoDB, Express.js, React, and Node.js featuring user authentication and role-based access.

## Project Structure

```
├── backend/                 # Express.js server
│   ├── config/             # Database configuration
│   ├── middleware/         # Authentication middleware
│   ├── models/             # MongoDB models
│   ├── routes/             # API routes
│   ├── server.js           # Main server file
│   └── package.json        # Backend dependencies
├── frontend/               # React application
│   ├── public/             # Static files
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── context/        # React context for state management
│   │   ├── pages/          # Page components
│   │   ├── services/       # API service functions
│   │   └── App.js          # Main app component
│   └── package.json        # Frontend dependencies
└── .github/
    └── copilot-instructions.md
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

Create a `.env` file in the backend directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/marketplace
JWT_SECRET=your_jwt_secret_key_here_change_this_in_production
```

## Running the Application

### 1. Start MongoDB
Make sure MongoDB is running on your system.

### 2. Start the Backend Server
```bash
cd backend
npm run dev
```
The server will run on http://localhost:5000

### 3. Start the Frontend Development Server
```bash
cd frontend
npm start
```
The React app will run on http://localhost:3000

you can also just run the following command
```bash
npm run dev
```

## API Endpoints

### Authentication Routes (`/api/auth`)

- `POST /register` - Register a new user
- `POST /login` - Login user
- `GET /profile` - Get user profile (protected)
- `POST /logout` - Logout user (protected)

## Usage

### Registration
1. Navigate to http://localhost:3000/register
2. Fill in the registration form with:
   - Full name
   - Email address
   - Role (Buyer/Seller)
   - Password
   - Confirm password
3. Click "Create Account"

### Login
1. Navigate to http://localhost:3000/login
2. Enter your email and password
3. Click "Sign In"

### Dashboard
After successful authentication, users are redirected to a dashboard where they can:
- View their profile information
- Access role-specific features
- Logout from the application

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

## Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- Protected routes with middleware
- Input validation and sanitization
- CORS configuration
- Error handling and logging

## Development Scripts

### Backend
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon

### Frontend
- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests

## Contributing

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some Feature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the ISC License.