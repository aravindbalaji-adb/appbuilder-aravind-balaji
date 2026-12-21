'use strict';

const crypto = require('crypto');

// Generate a secure hash
function encrypt(value, encryptionKey) {
  console.log("encryptionKey: ", encryptionKey);
  if (!encryptionKey) {
    throw new Error('ENCRYPTION_KEY is required')
  }

  const hash = crypto.pbkdf2Sync(
    String(value),
    String(encryptionKey),
    600000,
    32,
    'sha256'
  )

  return hash.toString('hex')
}

// Verify a value against its stored hash
 function decrypt(value, stored, encryptionKey) {
  if (!encryptionKey || !/^[0-9a-f]{64}$/i.test(String(stored))) {
    return false
  }

  const hash = encrypt(value, encryptionKey)

  return crypto.timingSafeEqual(
    Buffer.from(hash, 'hex'),
    Buffer.from(stored, 'hex')
  )
}

module.exports = { encrypt, decrypt };