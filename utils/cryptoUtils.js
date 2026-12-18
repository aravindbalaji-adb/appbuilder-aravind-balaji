'use strict';

const crypto = require('crypto');

// Generate a secure hash
function encrypt(value) {
  const salt = crypto.randomBytes(16);

  const hash = crypto.pbkdf2Sync(
    String(value),
    salt,
    600000,
    32,
    'sha256'
  );

  return `${salt.toString('hex')}:${hash.toString('hex')}`;
}

// Verify a value against its stored hash
function decrypt(value, stored) {
  try {
    const [saltHex, hashHex] = String(stored).split(':');

    if (!saltHex || !hashHex) return false;

    const salt = Buffer.from(saltHex, 'hex');
    const originalHash = Buffer.from(hashHex, 'hex');

    if (salt.length !== 16 || originalHash.length !== 32) {
      return false;
    }

    const hash = crypto.pbkdf2Sync(
      String(value),
      salt,
      600000,
      32,
      'sha256'
    );

    return crypto.timingSafeEqual(hash, originalHash);
  } catch {
    return false;
  }
}

module.exports = { encrypt, decrypt };