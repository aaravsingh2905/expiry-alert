const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { seedDemoForUser } = require('../utils/seedData');

function generateToken(id) {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
}

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user account
 * @access  Public
 */
const register = async (req, res, next) => {
  try {
    const { Name, Email, Password, seedSampleData } = req.body;

    if (!Name || !Email || !Password) {
      res.status(400);
      throw new Error('Please provide Name, Email, and Password.');
    }

    if (Password.length < 6) {
      res.status(400);
      throw new Error('Password must be at least 6 characters long.');
    }

    const normalizedEmail = Email.trim().toLowerCase();
    const existingUser = await User.findOne({ Email: normalizedEmail });
    if (existingUser) {
      res.status(400);
      throw new Error('An account with this email already exists.');
    }

    const user = await User.create({
      Name: Name.trim(),
      Email: normalizedEmail,
      Password,
    });

    if (seedSampleData) {
      await seedDemoForUser(user._id);
    }

    res.status(201).json({
      success: true,
      token: generateToken(user._id),
      user: {
        id: user._id,
        Name: user.Name,
        Email: user.Email,
        CreatedAt: user.CreatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user & return JWT
 * @access  Public
 */
const login = async (req, res, next) => {
  try {
    const { Email, Password } = req.body;

    if (!Email || !Password) {
      res.status(400);
      throw new Error('Please provide both Email and Password.');
    }

    const user = await User.findOne({ Email: Email.trim().toLowerCase() }).select('+Password');
    if (!user) {
      res.status(401);
      throw new Error('Invalid email or password.');
    }

    const isMatch = await user.matchPassword(Password);
    if (!isMatch) {
      res.status(401);
      throw new Error('Invalid email or password.');
    }

    res.json({
      success: true,
      token: generateToken(user._id),
      user: {
        id: user._id,
        Name: user.Name,
        Email: user.Email,
        CreatedAt: user.CreatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/auth/me
 * @desc    Get current logged in user profile
 * @access  Private
 */
const getMe = async (req, res, next) => {
  try {
    res.json({
      success: true,
      user: {
        id: req.user._id,
        Name: req.user.Name,
        Email: req.user.Email,
        CreatedAt: req.user.CreatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/auth/forgot-password
 * @desc    Generate a short-lived password reset code/token for the user email
 * @access  Public
 */
const forgotPassword = async (req, res, next) => {
  try {
    const { Email } = req.body;
    if (!Email) {
      res.status(400);
      throw new Error('Please provide your account email address.');
    }

    const user = await User.findOne({ Email: Email.trim().toLowerCase() });
    if (!user) {
      res.status(404);
      throw new Error('No account found with that email address.');
    }

    // Generate a 6-digit verification reset token (returned in dev/demo response since no SMTP server is configured)
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedToken = crypto.createHash('sha256').update(resetCode).digest('hex');

    user.ResetToken = hashedToken;
    user.ResetTokenExpire = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    await user.save({ validateBeforeSave: false });

    res.json({
      success: true,
      message: 'Password reset verification code generated. Valid for 15 minutes.',
      // Exposed in local/development mode so Forgot Password can be tested immediately without SMTP
      demoResetCode: resetCode,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/auth/reset-password
 * @desc    Verify reset code and update user password
 * @access  Public
 */
const resetPassword = async (req, res, next) => {
  try {
    const { Email, resetCode, newPassword } = req.body;

    if (!Email || !resetCode || !newPassword) {
      res.status(400);
      throw new Error('Email, verification code, and new password are required.');
    }

    if (newPassword.length < 6) {
      res.status(400);
      throw new Error('New password must be at least 6 characters.');
    }

    const hashedToken = crypto.createHash('sha256').update(String(resetCode).trim()).digest('hex');

    const user = await User.findOne({
      Email: Email.trim().toLowerCase(),
      ResetToken: hashedToken,
      ResetTokenExpire: { $gt: new Date() },
    }).select('+Password +ResetToken +ResetTokenExpire');

    if (!user) {
      res.status(400);
      throw new Error('Invalid or expired verification code.');
    }

    user.Password = newPassword;
    user.ResetToken = undefined;
    user.ResetTokenExpire = undefined;
    await user.save();

    res.json({
      success: true,
      message: 'Password updated successfully. You can now sign in with your new password.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword,
};
