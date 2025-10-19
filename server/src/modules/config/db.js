const mongoose = require('mongoose');

const connectMongo = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/task_manager';
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, {
    dbName: uri.includes('/') ? undefined : 'task_manager',
  });
  console.log('MongoDB connected');
};

module.exports = { connectMongo };
