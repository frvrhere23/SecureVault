/**
 * Client-Side AES-256 Encryption Utility
 * ==========================================
 * Zero-Knowledge Encryption — all crypto happens in the browser.
 * The server never receives or stores any plaintext data.
 *
 * Usage (copy this file into your React/Vite client project):
 *
 *   import { deriveKey, encryptItem, decryptItem } from './cryptoUtils';
 *
 *   // 1. On unlock vault (once per session):
 *   const key = await deriveKey(masterPassword, userSalt);
 *
 *   // 2. Encrypt before sending to server:
 *   const { encryptedData, iv } = encryptItem({ name, username, password, url, notes }, key);
 *   await api.post('/api/vault', { encryptedData, iv, itemType: 'login' });
 *
 *   // 3. Decrypt after receiving from server:
 *   const item = decryptItem(encryptedData, iv, key);
 */

import CryptoJS from 'crypto-js';

/**
 * Derives a cryptographic key from the master password using PBKDF2.
 * The salt should be the user's unique ID or a dedicated salt stored server-side.
 * This is done client-side — the derived key NEVER leaves the browser.
 *
 * @param {string} masterPassword - The user's master password
 * @param {string} salt           - A unique per-user salt (e.g. user._id)
 * @returns {CryptoJS.lib.WordArray} - The derived 256-bit key
 */
export const deriveKey = (masterPassword, salt) => {
    return CryptoJS.PBKDF2(masterPassword, salt, {
        keySize: 256 / 32,   // 256-bit key
        iterations: 100000,  // 100,000 iterations — NIST recommended minimum
        hasher: CryptoJS.algo.SHA256
    });
};

/**
 * Encrypts a vault item object with AES-256-CBC.
 * Generates a new random IV for every encryption call.
 *
 * @param {object} itemData - The plaintext vault item { name, username, password, url, notes }
 * @param {CryptoJS.lib.WordArray} key - The derived AES key
 * @returns {{ encryptedData: string, iv: string }} - Base64 ciphertext and hex IV
 */
export const encryptItem = (itemData, key) => {
    const iv = CryptoJS.lib.WordArray.random(16); // 128-bit random IV
    const plaintext = JSON.stringify(itemData);

    const encrypted = CryptoJS.AES.encrypt(plaintext, key, {
        iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
    });

    return {
        encryptedData: encrypted.toString(),   // Base64 encoded ciphertext
        iv: iv.toString(CryptoJS.enc.Hex)      // Hex encoded IV
    };
};

/**
 * Decrypts a vault item from ciphertext.
 *
 * @param {string} encryptedData - Base64 encoded ciphertext from the server
 * @param {string} ivHex         - Hex encoded IV from the server
 * @param {CryptoJS.lib.WordArray} key - The derived AES key
 * @returns {object} - The decrypted vault item object
 */
export const decryptItem = (encryptedData, ivHex, key) => {
    const iv = CryptoJS.enc.Hex.parse(ivHex);

    const decrypted = CryptoJS.AES.decrypt(encryptedData, key, {
        iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
    });

    const plaintext = decrypted.toString(CryptoJS.enc.Utf8);
    if (!plaintext) {
        throw new Error('Decryption failed — wrong master password or corrupted data');
    }

    return JSON.parse(plaintext);
};
