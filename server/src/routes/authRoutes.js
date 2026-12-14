const express = require('express');
const {
  requestRegisterOtp,
  verifyRegisterOtp,
  requestPasswordResetOtp,
  resetPasswordWithOtp,
  login,
  getMe,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/register/request-otp', requestRegisterOtp);
router.post('/register/verify-otp', verifyRegisterOtp);
router.post('/forgot-password/request-otp', requestPasswordResetOtp);
router.post('/forgot-password/reset', resetPasswordWithOtp);
router.post('/login', login);
router.get('/me', protect, getMe);

module.exports = router;
