const mongoose = require('mongoose');

/**
 * VaultItem Model — Zero-Knowledge Design
 *
 * All sensitive data (name, username, password, notes, url) is stored
 * as AES-256 ciphertext encrypted on the CLIENT before being sent.
 * The server stores only blobs it can never decrypt (it has no key).
 *
 * Schema fields:
 * - encryptedData:  The AES-256-CBC encrypted blob (produced by client using crypto-js)
 * - iv:            The Initialization Vector used for encryption (sent alongside ciphertext)
 * - itemType:      Non-sensitive category tag (e.g. 'login', 'card', 'note')
 * - owner:         Reference to the User who owns this vault item
 */
const vaultItemSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    // The AES-256 encrypted payload — a JSON object stringified then encrypted.
    // Typically contains: { name, username, password, url, notes }
    encryptedData: {
        type: String,
        required: [true, 'Encrypted data payload is required']
    },
    // Initialization Vector (IV) used during encryption.
    // Must be stored alongside ciphertext so the client can decrypt it.
    iv: {
        type: String,
        required: [true, 'IV is required for decryption']
    },
    // Non-sensitive category that helps the client organize items without decrypting all.
    itemType: {
        type: String,
        enum: ['login', 'card', 'note', 'identity', 'other'],
        default: 'login'
    }
}, { timestamps: true });

module.exports = mongoose.model('VaultItem', vaultItemSchema);
