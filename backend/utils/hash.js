const bcrypt = require("bcrypt");

const SALT_ROUNDS = 10;

async function hashPassword(password) {
  if (!password) {
    throw new Error("Password is required for hashing");
  }

  const hashed = await bcrypt.hash(password, SALT_ROUNDS);
  return hashed;
}

async function comparePassword(password, hash) {
  return await bcrypt.compare(password, hash);
}

module.exports = {
  hashPassword,
  comparePassword
};
