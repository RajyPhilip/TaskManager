const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    const err = new Error('Not authorized. Missing authentication token.');
    err.statusCode = 401;
    throw err;
  }

  const token = authHeader.split(' ')[1];
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not configured');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, secret);
  } catch {
    const err = new Error('Invalid or expired authentication token.');
    err.statusCode = 401;
    throw err;
  }

  const user = await User.findById(decoded.id).select('-password');
  if (!user) {
    const err = new Error('User belonging to this token no longer exists.');
    err.statusCode = 401;
    throw err;
  }

  req.user = user;
  next();
});

module.exports = { protect };
