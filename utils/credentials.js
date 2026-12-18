'use strict'

const { encrypt, decrypt } = require('./cryptoUtils')

function hashPassword (password) {
  return encrypt(password)
}

function verifyPassword (password, stored) {
  if (typeof stored !== 'string') return false

  try {
    return decrypt(password, stored)
  } catch (e) {
    return false
  }
}

module.exports = { hashPassword, verifyPassword }