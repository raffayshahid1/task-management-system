const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const dbType = process.env.DB_TYPE || 'mongodb';
    
    if (dbType === 'memory') {
      console.log('✅ Using in-memory database (NeDB)');
      return;
    }

    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/task-management';
    
    const conn = await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    console.log('\n💡 SOLUTIONS:');
    console.log('1. Use in-memory database (no setup required):');
    console.log('   npm run start:memory');
    console.log('\n2. Use MongoDB Atlas (Recommended - No local installation needed):');
    console.log('   - Go to https://www.mongodb.com/atlas');
    console.log('   - Sign up for free account');
    console.log('   - Create free cluster');
    console.log('   - Get connection string and add to .env file');
    console.log('\n3. Or install MongoDB locally:');
    console.log('   - macOS: brew install mongodb-community');
    console.log('   - Windows: Download from mongodb.com');
    console.log('   - Linux: sudo apt install mongodb');
    console.log('\n4. Or use Docker:');
    console.log('   - docker run -d -p 27017:27017 --name mongodb mongo:latest');
    
    process.exit(1);
  }
};

module.exports = connectDB; 