const jwt = require('jsonwebtoken');

/**
 * Middleware to protect routes.
 * Verifies the Bearer access token from the Authorization header.
 * Attaches decoded user payload to req.user.
 */
const protect = (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer ')
    ) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized — no token provided'
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
        req.user = decoded; // { id, iat, exp }
        next();
    } catch (err) {
        const message =
            err.name === 'TokenExpiredError'
                ? 'Access token expired — please refresh'
                : 'Not authorized — invalid token';
        return res.status(401).json({ success: false, message });
    }
};

module.exports = { protect };
