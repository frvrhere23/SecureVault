/**
 * Password Strength Analyzer Logic
 * ==========================================
 * This utility helps classify passwords based on complexity.
 * It is used for real-time feedback in the React client.
 */

/**
 * Checks password strength and returns score + feedback.
 * 
 * @param {string} password 
 * @returns {{ score: number, label: string, feedback: string[] }}
 */
export const analyzePasswordStrength = (password) => {
    let score = 0;
    let feedback = [];

    if (!password) return { score: 0, label: 'None', feedback: [] };

    // Length check
    if (password.length >= 8) {
        score += 1;
    } else {
        feedback.push('Must be at least 8 characters long');
    }

    // Complexity checks
    if (/\d/.test(password)) {
        score += 1;
    } else {
        feedback.push('Add a number');
    }

    if (/[A-Z]/.test(password)) {
        score += 1;
    } else {
        feedback.push('Add an uppercase letter');
    }

    if (/[a-z]/.test(password)) {
        score += 1;
    } else {
        feedback.push('Add a lowercase letter');
    }

    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
        score += 1;
    } else {
        feedback.push('Add a special character');
    }

    // Determine label
    let label = 'Weak';
    if (score >= 5 && password.length >= 12) {
        label = 'Very Strong';
    } else if (score >= 5) {
        label = 'Strong';
    } else if (score >= 3) {
        label = 'Medium';
    }

    return { score, label, feedback };
};

/**
 * Generates a high-entropy secure password.
 * 
 * @param {number} length 
 * @param {object} options 
 * @returns {string}
 */
export const generateSecurePassword = (length = 16, { numbers = true, symbols = true, uppercase = true } = {}) => {
    const lowers = 'abcdefghijklmnopqrstuvwxyz';
    const uppers = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numers = '0123456789';
    const symbs = '!@#$%^&*()_+~`|}{[]:;?><,./-=';
    
    let chars = lowers;
    if (uppercase) chars += uppers;
    if (numbers) chars += numers;
    if (symbols) chars += symbs;
    
    let result = '';
    const array = new Uint32Array(length);
    window.crypto.getRandomValues(array);
    
    for (let i = 0; i < length; i++) {
        result += chars[array[i] % chars.length];
    }
    
    return result;
};

/**
 * Password match validator
 * 
 * @param {string} p1 
 * @param {string} p2 
 * @returns {boolean}
 */
export const passwordsMatch = (p1, p2) => p1 === p2;
