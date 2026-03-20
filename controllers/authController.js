const User = require('../models/User');
const { generateAccessToken, generateRefreshToken } = require('../utils/tokenUtils');
const jwt = require('jsonwebtoken');


const registerUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'An account with this email already exists' });
        }

        const user = await User.create({ email, password });

        const accessToken = generateAccessToken(user._id);
        const refreshToken = generateRefreshToken(user._id);

        // Persist hashed refresh token
        user.refreshToken = refreshToken;
        await user.save({ validateBeforeSave: false });

        // Send refresh token in HttpOnly cookie (inaccessible to JavaScript)
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        res.status(201).json({
            success: true,
            accessToken,
            user: { id: user._id, email: user.email }
        });
    } catch (err) {
        console.error('Register Trace:', err.stack);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};


 
const loginUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email }).select('+password +refreshToken +loginAttempts +lockUntil');

        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        // Check if account is locked
        if (user.isLocked) {
            return res.status(423).json({
                success: false,
                message: `Account is temporarily locked. Try again after ${new Date(user.lockUntil).toLocaleTimeString()}`
            });
        }

        const isMatch = await user.matchPassword(password);

        if (!isMatch) {
            await user.incLoginAttempts();
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        // Success - Reset attempts
        await user.resetAttempts();

        const accessToken = generateAccessToken(user._id);
        const refreshToken = generateRefreshToken(user._id);

        user.refreshToken = refreshToken;
        await user.save({ validateBeforeSave: false });

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        res.json({
            success: true,
            accessToken,
            user: { id: user._id, email: user.email }
        });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};


const refreshAccessToken = async (req, res) => {
    const token = req.cookies.refreshToken;

    if (!token) {
        return res.status(401).json({ success: false, message: 'No refresh token provided' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
        const user = await User.findById(decoded.id).select('+refreshToken');

        if (!user || user.refreshToken !== token) {
            return res.status(403).json({ success: false, message: 'Refresh token is invalid or has been revoked' });
        }

        const newAccessToken = generateAccessToken(user._id);

        res.json({ success: true, accessToken: newAccessToken });
    } catch (err) {
        return res.status(403).json({ success: false, message: 'Refresh token expired or invalid' });
    }
};


const logoutUser = async (req, res) => {
    const token = req.cookies.refreshToken;

    if (token) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
            await User.findByIdAndUpdate(decoded.id, { refreshToken: null });
        } catch (_) {
            // Token may be expired, still clear cookie
        }
    }

    res.clearCookie('refreshToken', { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production' });
    res.json({ success: true, message: 'Logged out successfully' });
};

module.exports = { registerUser, loginUser, refreshAccessToken, logoutUser };
