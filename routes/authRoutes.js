const express = require('express');
const router = express.Router();
const {
    registerUser,
    loginUser,
    refreshAccessToken,
    logoutUser
} = require('../controllers/authController');

const { authLimiter } = require('../middleware/rateLimitMiddleware');
const { validate, registerRules, loginRules } = require('../middleware/validationMiddleware');

// POST /api/auth/register
router.post('/register', authLimiter, registerRules, validate, registerUser);

// POST /api/auth/login
router.post('/login', authLimiter, loginRules, validate, loginUser);

// POST /api/auth/refresh  — uses HttpOnly cookie
router.post('/refresh', refreshAccessToken);

// POST /api/auth/logout
router.post('/logout', logoutUser);

module.exports = router;
