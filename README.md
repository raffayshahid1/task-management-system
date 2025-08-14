# Task Management System

A full-stack task management application built with Node.js, Express.js, MongoDB, and React.js.

## Features

### Backend Features
- RESTful API with CRUD operations for tasks
- MongoDB database integration
- Input validation and error handling
- JWT authentication system
- Search and filtering capabilities

### Frontend Features
- Modern React.js interface
- Responsive design with Tailwind CSS
- Task creation, editing, and deletion
- Search and filter functionality
- Progress tracking with visual indicators
- User authentication

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB (with Mongoose)
- JWT for authentication
- bcrypt for password hashing
- express-validator for input validation

### Frontend
- React.js
- Tailwind CSS
- Axios for API communication
- React Router for navigation

## Project Structure

```
task-management-system/
├── backend/                 # Backend API server
│   ├── config/             # Database configuration
│   ├── controllers/        # Route controllers
│   ├── middleware/         # Custom middleware
│   ├── models/            # Database models
│   ├── routes/            # API routes
│   ├── utils/             # Utility functions
│   └── server.js          # Main server file
├── frontend/              # React frontend application
│   ├── public/            # Static files
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   ├── utils/         # Utility functions
│   │   └── App.js         # Main App component
│   └── package.json
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB installed and running
- npm or yarn package manager

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the backend directory:
   ```
   MONGODB_URI=mongodb://localhost:27017/task-management
   JWT_SECRET=your-secret-key
   PORT=5000
   ```

4. Start the backend server:
   ```bash
   npm start
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the frontend development server:
   ```bash
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user

### Tasks
- `GET /api/tasks` - Get all tasks (with optional filters)
- `POST /api/tasks` - Create a new task
- `GET /api/tasks/:id` - Get a specific task
- `PUT /api/tasks/:id` - Update a task
- `DELETE /api/tasks/:id` - Delete a task

## Features Implemented

### Week 1: Backend Development ✅
- [x] Environment setup with Node.js and Express.js
- [x] MongoDB database integration
- [x] RESTful API endpoints for CRUD operations
- [x] Input validation and error handling
- [x] Database schema with required fields

### Week 2: Frontend Development ✅
- [x] React.js frontend setup
- [x] Task list component
- [x] Task form for creation and editing
- [x] Task details component
- [x] API integration with Axios
- [x] Responsive design with Tailwind CSS

### Week 3: Advanced Features ✅
- [x] JWT authentication system
- [x] Search functionality
- [x] Status filtering
- [x] Progress tracking with visual indicators
- [x] Performance optimization
- [x] Error handling and user feedback

## Usage

1. Start both backend and frontend servers
2. Register a new account or login with existing credentials
3. Create, edit, and manage your tasks
4. Use search and filters to organize your tasks
5. Track your progress with the visual progress indicator

## Testing

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is licensed under the MIT License. 