const { body, validationResult } = require('express-validator');

/**
 * Common validation error handler
 */
const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            errors: errors.array().map(err => ({ field: err.param, message: err.msg }))
        });
    }
    next();
};

/**
 * Registration validation rules
 */
const registerRules = [
    body('email').isEmail().withMessage('Enter a valid email address').normalizeEmail(),
    body('password')
        .isLength({ min: 8 }).withMessage('Password must be at least 8 characters long')
        .matches(/\d/).withMessage('Password must contain at least one number')
        .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
        .matches(/[a-z]/).withMessage('Password must contain at least one lowercase letter')
        .matches(/[!@#$%^&*(),.?":{}|<>]/).withMessage('Password must contain at least one special character'),
];

/**
 * Login validation rules
 */
const loginRules = [
    body('email').isEmail().withMessage('Enter a valid email address').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required')
];

/**
 * Vault item validation rules
 */
const vaultItemRules = [
    body('encryptedData').notEmpty().withMessage('encryptedData is required'),
    body('iv').notEmpty().withMessage('IV is required'),
    body('itemType').optional().isIn(['login', 'card', 'note', 'identity', 'other']).withMessage('Invalid itemType')
];

module.exports = {
    validate,
    registerRules,
    loginRules,
    vaultItemRules
};
