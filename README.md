# Secure Reset System

**A full-stack authentication system with registration, login and a three-step password reset
(email → one-time password → single-use reset token), built with Node.js, Express, MongoDB and React.**

The project demonstrates how a password-reset flow is built securely: passwords hashed with bcrypt,
OTPs from a cryptographically secure generator with a 5-minute expiry, and a separate 256-bit reset token
that expires after 10 minutes and works only once. It also includes an honest
[security review](#security-review) of what is still missing before production use.

![Node.js](https://img.shields.io/badge/Node.js-Express%205-green)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%209-darkgreen)
![React](https://img.shields.io/badge/React-19%20%2B%20Vite%207-blue)
![bcrypt](https://img.shields.io/badge/passwords-bcrypt-orange)

---

## Contents
1. [How it works](#how-it-works)
2. [Features](#features)
3. [Security design](#security-design)
4. [API reference](#api-reference)
5. [Data model](#data-model)
6. [Tech stack](#tech-stack)
7. [Getting started](#getting-started)
8. [Project structure](#project-structure)
9. [Security review](#security-review)
10. [Roadmap](#roadmap)

---

## How it works

### Password reset flow
```mermaid
sequenceDiagram
    actor U as User
    participant F as React frontend
    participant B as Express API
    participant D as MongoDB

    U->>F: Enter email (Forgot password)
    F->>B: POST /api/auth/request-reset {email}
    B->>B: 6-digit OTP via crypto.randomInt
    B->>D: save otp + otpExpiry (now + 5 min)
    B-->>F: OTP (development mode: shown in a popup instead of emailed)

    U->>F: Enter OTP
    F->>B: POST /api/auth/verify-otp {email, otp}
    B->>D: check OTP matches and is not expired
    B->>B: reset token = crypto.randomBytes(32) (256 bits)
    B->>D: save token + expiry (now + 10 min), clear OTP
    B-->>F: resetToken

    U->>F: Enter new password
    F->>B: POST /api/auth/reset-password {resetToken, newPassword}
    B->>D: find user with this token that hasn't expired
    B->>B: bcrypt hash of new password
    B->>D: save hash, clear token (single use)
    B-->>F: Password reset successful
```

### Screens
The frontend is a single card that moves between steps:

| Screen | What it does |
|---|---|
| Register | Create an account with email and password |
| Login | Check email and password; shows a success screen (with confetti) or a failure screen |
| Forgot password | Request an OTP for a registered email |
| Verify OTP | Enter the 6-digit code to receive a reset token |
| Reset password | Choose a new password using the reset token |

---

## Features
- **Registration** with duplicate-email check
- **Login** with bcrypt password verification and a single generic error for wrong email *or* wrong password
- **Forgot password** with a 6-digit one-time password
- **OTP verification** with a 5-minute expiry; the OTP is cleared once used
- **Reset token**: 256-bit random token, 10-minute expiry, cleared after one use
- **Password reset** that stores only the new bcrypt hash
- **React frontend** (Vite) walking through every step
- **REST API** with JSON responses and consistent status codes (400, 401, 404, 500)

---

## Security design
| Control | Implementation | Why it matters |
|---|---|---|
| Password storage | `bcrypt` with 10 salt rounds (`backend/utils/hash.js`) | A unique salt per password and a deliberately slow hash make leaked databases expensive to crack |
| No plain-text passwords | Only `passwordHash` is stored | Even the database owner never sees passwords |
| Secure OTP generation | `crypto.randomInt` (`backend/utils/otp.js`) | Cryptographically secure randomness, unlike `Math.random()` |
| OTP expiry | 5 minutes (`otpExpiry`) | Limits how long a code is useful |
| OTP is single-use | Cleared when verified | The same code can't be used twice |
| Two-step reset | OTP first, then a separate reset token | Proving control of the account is separate from changing the password |
| Strong reset token | `crypto.randomBytes(32)` → 64 hex characters | 2^256 possible values: impossible to guess |
| Token expiry and single use | 10 minutes, cleared after the reset | A stolen or old token can't be reused |
| Generic login error | "Invalid email or password" for both cases | Login doesn't reveal which emails are registered |
| Server errors | Logged on the server, generic message to the client | Stack traces and internals aren't leaked |

---

## API reference
Base URL: `http://localhost:5000/api/auth`. All requests and responses are JSON.

### `POST /register`
```json
{ "email": "user@example.com", "password": "S3cure!pass" }
```
| Status | Response |
|---|---|
| 200 | `{ "message": "User registered successfully" }` |
| 400 | `Email and password required` or `User already exists` |
| 500 | `Registration failed` |

### `POST /login`
```json
{ "email": "user@example.com", "password": "S3cure!pass" }
```
| Status | Response |
|---|---|
| 200 | `{ "message": "Login successful" }` |
| 400 | `Email and password required` |
| 401 | `Invalid email or password` |

### `POST /request-reset`
```json
{ "email": "user@example.com" }
```
| Status | Response |
|---|---|
| 200 | `{ "message": "OTP sent successfully", "otp": "483920" }`. **Development mode:** the OTP is returned so the frontend can show it; in production it must be emailed instead |
| 404 | `User not found` |

### `POST /verify-otp`
```json
{ "email": "user@example.com", "otp": "483920" }
```
| Status | Response |
|---|---|
| 200 | `{ "message": "OTP verified successfully", "resetToken": "<64 hex characters>" }` |
| 401 | `Invalid OTP` or `OTP expired` |
| 404 | `User not found` |

### `POST /reset-password`
```json
{ "resetToken": "<64 hex characters>", "newPassword": "N3w!password" }
```
| Status | Response |
|---|---|
| 200 | `{ "message": "Password reset successful" }` |
| 400 | `Token and new password required` |
| 401 | `Invalid or expired reset token` |

`GET /` on port 5000 returns `Secure Reset System Backend Running` (health check).

---

## Data model
`User` collection (`backend/models/User.js`):

| Field | Type | Purpose |
|---|---|---|
| `email` | String, required, unique | Login identifier |
| `passwordHash` | String, required | bcrypt hash; the password itself is never stored |
| `role` | String, default `"user"` | Reserved for role-based access |
| `otp` | String | Current one-time password (cleared after use) |
| `otpExpiry` | Date | When the OTP stops working |
| `resetToken` | String | Current reset token (cleared after use) |
| `resetTokenExpiry` | Date | When the reset token stops working |

---

## Tech stack
| Layer | Technology |
|---|---|
| Backend | Node.js, Express 5, Mongoose 9, bcrypt 6, Node `crypto`, CORS |
| Database | MongoDB (local, `secure_reset_system` database) |
| Frontend | React 19, Vite 7, plain CSS, Fetch API |
| Tooling | ESLint (frontend) |

---

## Getting started

### Prerequisites
- [Node.js](https://nodejs.org/) 20.19+ or 22.12+ (required by Vite 7)
- [MongoDB Community Server](https://www.mongodb.com/try/download/community) running on `mongodb://127.0.0.1:27017`

### Backend
```bash
cd backend
npm install
node server.js
```
Expected output: `Server running on port 5000` and `MongoDB connected`.

### Frontend
In a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the URL Vite prints (usually http://localhost:5173).

### Try the flow
1. Register with an email and password.
2. Log in to check the account works.
3. Click **Forgot password**, enter the email, and note the OTP shown in the popup.
4. Enter the OTP to get a reset token (passed along automatically).
5. Set a new password, then log in with it.

---

## Project structure
```
secure-reset-system/
├── backend/
│   ├── server.js            Express app: JSON parsing, CORS, routes, port 5000
│   ├── config/db.js         MongoDB connection
│   ├── models/User.js       User schema (hash, OTP, reset token, expiries)
│   ├── routes/auth.js       register, login, request-reset, verify-otp, reset-password
│   ├── utils/hash.js        bcrypt hashing and comparison
│   ├── utils/otp.js         secure 6-digit OTP generator
│   └── package.json
└── frontend/
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── App.jsx          step-by-step flow (register → login / reset)
        ├── App.css, index.css
        └── components/
            ├── Register.jsx
            ├── Login.jsx
            ├── LoginResult.jsx      success / failure screen
            ├── RequestReset.jsx     requests the OTP (shows it in development mode)
            ├── VerifyOTP.jsx
            └── ResetPassword.jsx
```

---

## Security review
A review of the current code against the
[OWASP Forgot Password Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)
and [Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html).
Unless marked otherwise, each item comes from reading the code. MongoDB wasn't running for this review, so none
were exploited end to end.

| # | Issue | Where | Risk | Fix |
|---|---|---|---|---|
| 1 | **NoSQL operator injection.** Request fields go straight into MongoDB queries. *Checked:* Mongoose keeps `{"resetToken": {"$ne": null}}` as an operator after casting (`sanitizeFilter` is off), so a reset request with that body would match any user who has an active reset token | `routes/auth.js` (all `findOne` calls) | High | Accept only strings (`typeof x === "string"`), or enable `mongoose.set("sanitizeFilter", true)` |
| 2 | **OTP returned in the API response** (development shortcut) | `request-reset` | High in production | Send the OTP by email (`nodemailer` is already a dependency) and never return it |
| 3 | **No rate limiting or attempt limit.** A 6-digit OTP has 900,000 values and can be guessed repeatedly within 5 minutes; login can be brute-forced | all routes | High | `express-rate-limit`, plus invalidating the OTP after ~5 wrong attempts |
| 4 | **User enumeration.** `request-reset` answers `User not found` and `register` answers `User already exists` | `request-reset`, `register` | Medium | Always answer "If the account exists, a code has been sent" |
| 5 | **OTP and reset token stored in plain text** | `models/User.js` | Medium | Store a SHA-256 hash of the token/OTP and compare hashes |
| 6 | **OTP compared with `!==`** (not constant-time) | `verify-otp` | Low | `crypto.timingSafeEqual` on equal-length buffers |
| 7 | **No password policy** | `register`, `reset-password` | Medium | Minimum length (e.g. 12), check against breached passwords |
| 8 | **Login creates no session or token** (`jsonwebtoken` is installed but unused) | `login` | Functional gap | Issue a JWT or session cookie (`HttpOnly`, `Secure`, `SameSite`) |
| 9 | **CORS allows every origin** | `server.js` | Low | Allow only the frontend's origin |
| 10 | **Hard-coded configuration** (database URL, port); `dotenv` is installed but unused | `config/db.js`, `server.js` | Low | Read from `.env` |
| 11 | **Old sessions/tokens aren't revoked after a reset**, and the user isn't notified | `reset-password` | Low | Invalidate existing sessions; send a "your password was changed" email |
| 12 | **No input validation** of email format or field types | all routes | Medium | Validate with `express-validator` or `zod` |

---

## Roadmap
- [ ] Email delivery of OTPs with Nodemailer; remove the OTP from API responses
- [ ] Rate limiting and an OTP attempt limit
- [ ] Input validation and NoSQL-injection protection
- [ ] Generic responses to prevent user enumeration
- [ ] Hash OTPs and reset tokens at rest
- [ ] JWT sessions after login, with logout and session revocation on password reset
- [ ] Password strength policy
- [ ] Configuration through `.env`
- [ ] Automated tests (Jest + Supertest) for every route and attack case above
