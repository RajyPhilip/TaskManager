const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const OtpVerification = require('../models/OtpVerification');
const PasswordReset = require('../models/PasswordReset');
const User = require('../models/User');
const { sendOtpEmail } = require('../services/mailer');
const asyncHandler = require('../utils/asyncHandler');

const OTP_EXPIRY_MINUTES = 10;
const RESEND_COOLDOWN_MS = 30 * 1000;
const MAX_OTP_ATTEMPTS = 5;

function signToken(userId) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not configured');
  }
  return jwt.sign({ id: userId }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

function createHttpError(message, statusCode) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function formatUserResponse(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
  };
}

function hashOtp(otp) {
  return crypto.createHash('sha256').update(String(otp)).digest('hex');
}

function isOtpMatch(candidateOtp, storedHash) {
  const candidateBuf = Buffer.from(hashOtp(candidateOtp), 'hex');
  const storedBuf = Buffer.from(storedHash, 'hex');
  if (candidateBuf.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(candidateBuf, storedBuf);
}

async function ensureResendCooldown(Model, email) {
  const existingPending = await Model.findOne({ email });
  if (existingPending && Date.now() - existingPending.lastSentAt.getTime() < RESEND_COOLDOWN_MS) {
    const waitSeconds = Math.ceil(
      (RESEND_COOLDOWN_MS - (Date.now() - existingPending.lastSentAt.getTime())) / 1000
    );
    throw createHttpError(`Please wait ${waitSeconds}s before requesting a new code.`, 429);
  }
}

async function verifyOtpRecord(Model, email, otp) {
  const cleanOtp = String(otp || '').trim();
  if (!email || !/^\d{6}$/.test(cleanOtp)) {
    throw createHttpError('Email and a valid 6-digit verification code are required.', 400);
  }

  const record = await Model.findOne({ email });
  if (!record || record.expiresAt.getTime() < Date.now()) {
    if (record) await Model.deleteOne({ _id: record._id });
    throw createHttpError('Verification code has expired. Please request a new one.', 400);
  }

  if (record.attempts >= MAX_OTP_ATTEMPTS) {
    throw createHttpError('Too many failed attempts. Please request a new verification code.', 429);
  }

  if (!isOtpMatch(cleanOtp, record.otpHash)) {
    record.attempts += 1;
    await record.save();
    const remaining = MAX_OTP_ATTEMPTS - record.attempts;
    throw createHttpError(
      remaining > 0
        ? `Invalid verification code. ${remaining} attempt${remaining === 1 ? '' : 's'} left.`
        : 'Too many failed attempts. Please request a new verification code.',
      400
    );
  }

  return record;
}

const requestRegisterOtp = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const trimmedName = name?.trim() || '';
  const normalizedEmail = email?.trim().toLowerCase() || '';

  if (trimmedName.length < 2 || !/^\S+@\S+\.\S+$/.test(normalizedEmail) || !password || password.length < 6) {
    throw createHttpError(
      'Valid name (min 2 chars), email, and password (min 6 chars) are required.',
      400
    );
  }

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw createHttpError('An account with this email already exists.', 409);
  }

  await ensureResendCooldown(OtpVerification, normalizedEmail);

  const otp = String(crypto.randomInt(100000, 1000000));
  const passwordHash = await bcrypt.hash(password, 10);
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

  await OtpVerification.findOneAndUpdate(
    { email: normalizedEmail },
    {
      email: normalizedEmail,
      name: trimmedName,
      passwordHash,
      otpHash: hashOtp(otp),
      attempts: 0,
      lastSentAt: new Date(),
      expiresAt,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  try {
    await sendOtpEmail({
      to: normalizedEmail,
      name: trimmedName,
      otp,
      expiresInMinutes: OTP_EXPIRY_MINUTES,
      purpose: 'register',
    });
  } catch (err) {
    await OtpVerification.deleteOne({ email: normalizedEmail });
    throw err;
  }

  res.json({
    success: true,
    message: `Verification code sent to ${normalizedEmail}.`,
    expiresInMinutes: OTP_EXPIRY_MINUTES,
  });
});

const verifyRegisterOtp = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;
  const normalizedEmail = email?.trim().toLowerCase() || '';

  const record = await verifyOtpRecord(OtpVerification, normalizedEmail, otp);

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    await OtpVerification.deleteOne({ _id: record._id });
    throw createHttpError('An account with this email already exists.', 409);
  }

  const user = new User({
    name: record.name,
    email: record.email,
    password: record.passwordHash,
  });
  user.$locals = { skipPasswordHash: true };
  await user.save();

  await OtpVerification.deleteOne({ _id: record._id });

  const token = signToken(user._id);

  res.status(201).json({
    success: true,
    token,
    user: formatUserResponse(user),
  });
});

const requestPasswordResetOtp = asyncHandler(async (req, res) => {
  const normalizedEmail = req.body.email?.trim().toLowerCase() || '';

  if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
    throw createHttpError('Please provide a valid email address.', 400);
  }

  const user = await User.findOne({ email: normalizedEmail });
  if (!user) {
    throw createHttpError('No account found with this email address.', 404);
  }

  await ensureResendCooldown(PasswordReset, normalizedEmail);

  const otp = String(crypto.randomInt(100000, 1000000));
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

  await PasswordReset.findOneAndUpdate(
    { email: normalizedEmail },
    {
      email: normalizedEmail,
      otpHash: hashOtp(otp),
      attempts: 0,
      lastSentAt: new Date(),
      expiresAt,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  try {
    await sendOtpEmail({
      to: normalizedEmail,
      name: user.name,
      otp,
      expiresInMinutes: OTP_EXPIRY_MINUTES,
      purpose: 'reset',
    });
  } catch (err) {
    await PasswordReset.deleteOne({ email: normalizedEmail });
    throw err;
  }

  res.json({
    success: true,
    message: `Password reset code sent to ${normalizedEmail}.`,
    expiresInMinutes: OTP_EXPIRY_MINUTES,
  });
});

const resetPasswordWithOtp = asyncHandler(async (req, res) => {
  const { email, otp, newPassword } = req.body;
  const normalizedEmail = email?.trim().toLowerCase() || '';

  if (!newPassword || String(newPassword).length < 6) {
    throw createHttpError('New password must be at least 6 characters.', 400);
  }

  const record = await verifyOtpRecord(PasswordReset, normalizedEmail, otp);

  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user) {
    await PasswordReset.deleteOne({ _id: record._id });
    throw createHttpError('Account not found.', 404);
  }

  user.password = String(newPassword);
  await user.save();

  await PasswordReset.deleteOne({ _id: record._id });

  res.json({
    success: true,
    message: 'Password updated successfully. Sign in with your new password.',
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email?.trim() || !password) {
    throw createHttpError('Email and password are required.', 400);
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw createHttpError('Invalid email or password.', 401);
  }

  const token = signToken(user._id);

  res.json({
    success: true,
    token,
    user: formatUserResponse(user),
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: formatUserResponse(req.user),
  });
});

module.exports = {
  requestRegisterOtp,
  verifyRegisterOtp,
  requestPasswordResetOtp,
  resetPasswordWithOtp,
  login,
  getMe,
};
