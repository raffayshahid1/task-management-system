# Environment Setup Guide

## Option 1: MongoDB Atlas (Recommended - No Local Installation)

1. **Sign up for MongoDB Atlas**:
   - Go to https://www.mongodb.com/atlas
   - Create a free account
   - Create a free cluster (M0 tier)

2. **Get your connection string**:
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string

3. **Create .env file in backend folder**:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/task-management?retryWrites=true&w=majority
   JWT_SECRET=your-super-secret-jwt-key-for-task-management-system-2025
   PORT=5000
   NODE_ENV=development
   ```

4. **Replace the connection string**:
   - Replace `username` with your MongoDB Atlas username
   - Replace `password` with your MongoDB Atlas password
   - Replace `cluster0.xxxxx.mongodb.net` with your actual cluster URL

## Option 2: Local MongoDB (If you can install it)

Create .env file:
```
MONGODB_URI=mongodb://localhost:27017/task-management
JWT_SECRET=your-super-secret-jwt-key-for-task-management-system-2025
PORT=5000
NODE_ENV=development
```

## Option 3: Docker MongoDB (If you have Docker)

1. Run MongoDB container:
   ```bash
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   ```

2. Create .env file:
   ```
   MONGODB_URI=mongodb://localhost:27017/task-management
   JWT_SECRET=your-super-secret-jwt-key-for-task-management-system-2025
   PORT=5000
   NODE_ENV=development
   ``` 