'use strict'

// Document shape stored in the "users" collection.
// password is stored as a single hash string (scrypt$cost$salt$hash), never plain text.
// min/max are string lengths. The password max also bounds hashing input size (DoS guard).
const userSchema = {
  username: { type: 'string', required: true, min: 3, max: 50 },
  email: { type: 'string', required: true, unique: true, min: 5, max: 254 },
  password: { type: 'string', required: true, min: 8, max: 128 }
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function normalizeEmail (email) {
  return String(email).trim().toLowerCase()
}

// Validates a string value against the schema field's required/min/max rules.
function validateField (name, value, { trim = true } = {}) {
  const rule = userSchema[name]
  const text = typeof value === 'string' ? (trim ? value.trim() : value) : ''
  if (!text) return [`${name} is required`]
  const errors = []
  if (text.length < rule.min) errors.push(`${name} must be at least ${rule.min} characters`)
  if (text.length > rule.max) errors.push(`${name} must be at most ${rule.max} characters`)
  return errors
}

// Returns an array of error messages (empty when valid).
function validateRegistration (input = {}) {
  const errors = [
    ...validateField('username', input.username),
    ...validateField('email', input.email),
    ...validateField('password', input.password, { trim: false })
  ]
  if (typeof input.email === 'string' && input.email.trim() && !EMAIL_REGEX.test(input.email.trim())) {
    errors.push('email is invalid')
  }
  return errors
}

function validateLogin (input = {}) {
  const errors = []
  if (typeof input.email !== 'string' || !input.email.trim()) errors.push('email is required')
  if (typeof input.password !== 'string' || !input.password) errors.push('password is required')
  else if (input.password.length > userSchema.password.max) errors.push(`password must be at most ${userSchema.password.max} characters`)
  return errors
}

function buildUserDocument ({ username, email, passwordRecord }) {
  return {
    username: username.trim(),
    email: normalizeEmail(email),
    password: passwordRecord,
    createdAt: new Date().toISOString()
  }
}

// Strips the password (and internal fields) before returning a user to clients.
function toPublicUser (doc) {
  return { id: String(doc._id), username: doc.username, email: doc.email, createdAt: doc.createdAt }
}

module.exports = { userSchema, validateRegistration, validateLogin, buildUserDocument, toPublicUser, normalizeEmail }
