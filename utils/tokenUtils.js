const jwt = require('jsonwebtoken');

/**
 * Generates a short-lived JWT access token.
 * @param {string} userId - The user's MongoDB _id
 */
const generateAccessToken = (userId) => {
    return jwt.sign({ id: userId }, process.env.JWT_ACCESS_SECRET, {
        expiresIn: '15m'
    });
};

/**
 * Generates a long-lived JWT refresh token.
 * @param {string} userId - The user's MongoDB _id
 */
const generateRefreshToken = (userId) => {
    return jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
        expiresIn: '7d'
    });
};

module.exports = { generateAccessToken, generateRefreshToken };
