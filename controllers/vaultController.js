const VaultItem = require('../models/VaultItem');

/**
 * Zero-Knowledge Vault CRUD Controller
 *
 * The server only handles encrypted blobs.
 * All encryption/decryption happens exclusively on the client
 * using AES-256 with a key derived from the user's master password (PBKDF2).
 *
 * API receives:  { encryptedData (ciphertext), iv, itemType }
 * API returns:   { encryptedData, iv, itemType, _id, createdAt, updatedAt }
 */


const getVaultItems = async (req, res) => {
    try {
        const items = await VaultItem.find({ owner: req.user.id }).sort({ createdAt: -1 });
        res.json({ success: true, count: items.length, data: items });
    } catch (err) {
        console.error('Get vault items error:', err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};


const createVaultItem = async (req, res) => {
    const { encryptedData, iv, itemType } = req.body;

    if (!encryptedData || !iv) {
        return res.status(400).json({
            success: false,
            message: 'encryptedData and iv are required'
        });
    }

    try {
        const item = await VaultItem.create({
            owner: req.user.id,
            encryptedData,
            iv,
            itemType: itemType || 'login'
        });

        res.status(201).json({ success: true, data: item });
    } catch (err) {
        console.error('Create vault item error:', err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};


const getVaultItemById = async (req, res) => {
    try {
        const item = await VaultItem.findOne({ _id: req.params.id, owner: req.user.id });

        if (!item) {
            return res.status(404).json({ success: false, message: 'Vault item not found' });
        }

        res.json({ success: true, data: item });
    } catch (err) {
        console.error('Get vault item error:', err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};


const updateVaultItem = async (req, res) => {
    const { encryptedData, iv, itemType } = req.body;

    try {
        const item = await VaultItem.findOne({ _id: req.params.id, owner: req.user.id });

        if (!item) {
            return res.status(404).json({ success: false, message: 'Vault item not found' });
        }

        // Only update provided fields
        if (encryptedData) item.encryptedData = encryptedData;
        if (iv) item.iv = iv;
        if (itemType) item.itemType = itemType;

        await item.save();

        res.json({ success: true, data: item });
    } catch (err) {
        console.error('Update vault item error:', err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};


const deleteVaultItem = async (req, res) => {
    try {
        const item = await VaultItem.findOneAndDelete({ _id: req.params.id, owner: req.user.id });

        if (!item) {
            return res.status(404).json({ success: false, message: 'Vault item not found' });
        }

        res.json({ success: true, message: 'Vault item deleted' });
    } catch (err) {
        console.error('Delete vault item error:', err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = {
    getVaultItems,
    createVaultItem,
    getVaultItemById,
    updateVaultItem,
    deleteVaultItem
};
