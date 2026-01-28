# Secure Password Reset System

This project implements a secure authentication and password reset system using OTP verification.  
It includes both backend and frontend components.

---

## 🔐 Features

- User Registration
- User Login with password verification
- Forgot Password flow
- OTP generation and verification
- Secure password reset using reset tokens
- Frontend UI built with React
- Backend API built with Node.js, Express, and MongoDB

---

## 🧠 Security Concepts Used

### Authentication
- User identity is verified using email and password
- Passwords are never stored in plain text

### Hashing
- Passwords are hashed using **bcrypt**
- Prevents password leakage even if database is compromised

### OTP (One-Time Password)
- OTP generated during password reset
- OTP expires after a fixed time
- Prevents replay attacks

### Reset Token
- Secure random reset token generated after OTP verification
- Token has expiry and is invalidated after use

---

## 🛠️ Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- bcrypt
- crypto

### Frontend
- React (Vite)
- CSS
- Fetch API

---

## 🚀 How to Run the Project

### Backend
```bash
cd backend
npm install
node server.js
