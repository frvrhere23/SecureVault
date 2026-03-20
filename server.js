const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load env vars first
dotenv.config();

console.log('--- DEBUG: MONGODB_URI loaded? ', !!process.env.MONGODB_URI);

// Connect to MongoDB
connectDB();

const app = express();

// ─── Security Headers ─────────────────────────────────────────────────────────
// helmet() sets ~15 HTTP response headers that mitigate common web attacks:
// Content-Security-Policy, X-Frame-Options, X-XSS-Protection, etc.
app.use(helmet());

// ─── CORS ─────────────────────────────────────────────────────────────────────
app.use(cors({
    origin: [process.env.CLIENT_ORIGIN || 'http://localhost:5173', 'http://localhost:5174'],
    credentials: true
}));

// ─── Body Parsing & Cookies ───────────────────────────────────────────────────
app.use(express.json({ limit: '10kb' })); // Limit payload size
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// ─── Routes ───────────────────────────────────────────────────────────────────
const authRoutes = require('./routes/authRoutes');
const vaultRoutes = require('./routes/vaultRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/vault', vaultRoutes);

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
    res.json({ success: true, message: 'SecureVault API is running', env: process.env.NODE_ENV });
});

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
    res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal Server Error'
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`\n🔒 SecureVault server running on http://localhost:${PORT}`);
    console.log(`   Environment: ${process.env.NODE_ENV || 'development'}\n`);
});
