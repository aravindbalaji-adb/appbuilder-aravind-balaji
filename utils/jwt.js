'use strict'

const jwt = require('jsonwebtoken')

function getSecret (secret) {
  if (!secret) throw new Error('JWT_SECRET is not configured')
  return secret
}

// Payload intentionally excludes the password.
function generateToken (user, { secret, expiresIn = '1d' }) {
  return jwt.sign(
    { sub: String(user._id || user.id), email: user.email, username: user.username },
    getSecret(secret),
    { algorithm: 'HS256', expiresIn: expiresIn || '1d' }
  )
}

function verifyToken (token, { secret }) {
  return jwt.verify(token, getSecret(secret), { algorithms: ['HS256'] })
}

module.exports = { generateToken, verifyToken }
