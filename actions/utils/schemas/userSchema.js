'use strict'

// Document shape stored in the "users" collection.
// password is stored as a single hash string (scrypt$cost$salt$hash), never plain text.
// min/max are string lengths. The password max also bounds hashing input size (DoS guard).
const userSchema = {
  username: { type: 'string', required: true, min: 3, max: 50 },
  email: { type: 'string', required: true, unique: true },
  password: { type: 'string', required: true, min: 8, max: 128 }
}

module.exports = { userSchema }
