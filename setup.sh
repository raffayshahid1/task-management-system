#!/bin/bash

echo "🚀 Setting up Task Management System..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "📦 Installing backend dependencies..."
cd backend
npm install

echo "📦 Installing frontend dependencies..."
cd ../frontend
npm install

echo "✅ Dependencies installed successfully!"

echo ""
echo "🗄️  DATABASE SETUP REQUIRED:"
echo ""
echo "Since you can't install MongoDB locally, please use MongoDB Atlas:"
echo ""
echo "1. Go to https://www.mongodb.com/atlas"
echo "2. Sign up for a FREE account"
echo "3. Create a FREE cluster (M0 tier)"
echo "4. Get your connection string"
echo "5. Create .env file in backend folder with your connection string"
echo ""
echo "📝 Example .env file:"
echo "MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/task-management?retryWrites=true&w=majority"
echo "JWT_SECRET=your-super-secret-jwt-key-for-task-management-system-2025"
echo "PORT=5000"
echo "NODE_ENV=development"
echo ""
echo "🎯 After setting up MongoDB Atlas:"
echo ""
echo "1. Start the backend server:"
echo "   cd backend && npm start"
echo ""
echo "2. Start the frontend development server:"
echo "   cd frontend && npm start"
echo ""
echo "3. Open your browser and navigate to:"
echo "   http://localhost:3000"
echo ""
echo "📝 Default API endpoints:"
echo "   - Backend: http://localhost:5000"
echo "   - Frontend: http://localhost:3000"
echo ""
echo "🎉 Happy coding!" 