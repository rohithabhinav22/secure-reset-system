const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true
  },

  passwordHash: {
    type: String,
    required: true
  },

  role: {
    type: String,
    default: "user"
  },

  otp: String,
  otpExpiry: Date,

  resetToken: String,
  resetTokenExpiry: Date
});

/**
 * ❌ NO pre-save hook needed
 * We already hash password in auth.js
 */

module.exports = mongoose.model("User", userSchema);
