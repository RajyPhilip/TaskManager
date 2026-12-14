
const mongoose = require('mongoose');

let connectionPromise = null;

function resolveDbName(uri) {
  if (process.env.MONGODB_DB) {
    return process.env.MONGODB_DB.trim();
  }
  try {
    const parsed = new URL(uri.replace(/^mongodb(\+srv)?:\/\//, 'https://'));
    const pathDb = parsed.pathname.replace(/^\/+/, '').trim();
    return pathDb || 'taskmanager';
  } catch {
    return 'taskmanager';
  }
}

const connectDB = async () => {
  // Already connected
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  // Connection is already being established
  if (connectionPromise) {
    return connectionPromise;
  }

  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not configured');
  }

  const dbName = resolveDbName(process.env.MONGODB_URI);

  connectionPromise = mongoose
    .connect(process.env.MONGODB_URI, {
      dbName,
      bufferCommands: false,
    })
    .then((connection) => {
      console.log('MongoDB Atlas Connected Successfully');
      console.log(`Database: ${connection.connection.name}`);

      return connection.connection;
    })
    .catch((error) => {
      connectionPromise = null;
      console.error('MongoDB Connection Failed:', error.message);
      throw error;
    });

  return connectionPromise;
};

module.exports = connectDB;
