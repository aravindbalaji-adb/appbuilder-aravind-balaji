'use strict'

const { encrypt, decrypt } = require('./cryptoUtils')

function hashPassword (password ,encryptionKey) {
  return encrypt(password ,encryptionKey)
}

function verifyPassword (password, stored ,encryptionKey) {
  if (typeof stored !== 'string') return false

  try {
    return decrypt(password, stored ,encryptionKey)
  } catch (e) {
    return false
  }
}

module.exports = { hashPassword, verifyPassword }