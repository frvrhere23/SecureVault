# 🛡️ SecureVault

### **Full-Stack Zero-Knowledge Password Manager**  
*Built with MERN (MongoDB, Express, React, Node) & Framer Motion*

SecureVault is a high-security, zero-knowledge password manager designed to keep your digital life safe. Unlike traditional managers, **we never see your passwords.** All encryption happens locally in your browser using AES-256 (PBKDF2), and only the encrypted ciphertext ever touches our servers.

![SecureVault UI](./client/public/screenshots/auth.png)

---

## ✨ Key Features

*   **🔒 Zero-Knowledge Architecture**: Your master password is never sent to the server.
*   **💎 Premium UI/UX**: Deep dark mode with Glassmorphism and smooth Framer Motion animations.
*   **🧪 Live Strength Meter**: Visual feedback on your password complexity using secure entropy analysis.
*   **🪄 Magic Fill**: Built-in cryptographically strong password generator.
*   **🛡️ Secure Session Management**: JWT with HttpOnly Refresh/Access token rotation.
*   **⚡ Auto-Lock**: Vault automatically "seals" (clears the key from RAM) after 10 minutes of inactivity.

---

## 🛠️ Technical Stack

*   **Frontend**: React, Vite, Tailwind CSS, Framer Motion, Lucide Icons.
*   **Backend**: Node.js, Express, MongoDB, Mongoose.
*   **Security**: CryptoJS (AES-256), BcryptJS, Helmet, Express-Validator, Rate Limiting.
*   **Deployment**: Vercel (Frontend), Railway (Backend).

---

## 🚀 Quick Start

### 1. Prerequisites
*   Node.js (v18+)
*   MongoDB (Local or Atlas)

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/yourusername/SecureVault.git

# Install Server dependencies
npm install

# Install Client dependencies
cd client
npm install
```

### 3. Environment Setup
Create a `.env` file in the root:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
NODE_ENV=development
```

### 4. Run Locally
```bash
# Terminal 1 (Server)
npm run dev

# Terminal 2 (Client)
cd client
npm run dev
```

---

## 📖 Deep dive & Career Roadmap
Check out the **[DOCUMENTATION.md](./DOCUMENTATION.md)** for a deep technical walkthrough of the architecture, career advice for moving from **Junior to Senior**, and a detailed deployment guide.

---

## 📄 License
This project is licensed under the MIT License.

---

*“Security is not a product, but a process.”* – **Bruce Schneier**
