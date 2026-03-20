const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
    getVaultItems,
    createVaultItem,
    getVaultItemById,
    updateVaultItem,
    deleteVaultItem
} = require('../controllers/vaultController');

const { apiLimiter } = require('../middleware/rateLimitMiddleware');
const { validate, vaultItemRules } = require('../middleware/validationMiddleware');

// All vault routes require a valid access token and are subject to the API rate limit
router.use(protect);
router.use(apiLimiter);

// GET  /api/vault        — list all items
// POST /api/vault        — create a new item
router.route('/')
    .get(getVaultItems)
    .post(vaultItemRules, validate, createVaultItem);

// GET    /api/vault/:id  — get single item
// PUT    /api/vault/:id  — update item
// DELETE /api/vault/:id  — delete item
router.route('/:id')
    .get(getVaultItemById)
    .put(vaultItemRules, validate, updateVaultItem)
    .delete(deleteVaultItem);

module.exports = router;
