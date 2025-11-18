const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // MongoDB connection string
    // You can use MongoDB Atlas (cloud) or local MongoDB
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/marketing-crm';
    
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ MongoDB Connected Successfully');
    console.log(`📊 Database: ${mongoose.connection.name}`);
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    // Don't exit process, just log error
    console.log('⚠️  Continuing without database...');
  }
};

module.exports = connectDB;
