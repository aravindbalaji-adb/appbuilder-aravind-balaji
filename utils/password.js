'use strict'

const crypto = require('crypto')
const CryptoJS = require('crypto-js')

const ALGORITHM = 'PBKDF2-HMAC-SHA256'
const ITERATIONS = 600000
const SALT_BYTES = 16
const KEY_SIZE_BITS = 256

function derive (password, saltHex, iterations) {
  return CryptoJS.PBKDF2(password, CryptoJS.enc.Hex.parse(saltHex), {
    keySize: KEY_SIZE_BITS / 32,
    iterations,
    hasher: CryptoJS.algo.SHA256
  }).toString(CryptoJS.enc.Hex)
}

function hashPassword (password) {
  if (typeof password !== 'string' || !password) throw new Error('password must be a non-empty string')
  const salt = crypto.randomBytes(SALT_BYTES).toString('hex')
  return { algorithm: ALGORITHM, iterations: ITERATIONS, salt, hash: derive(password, salt, ITERATIONS) }
}

function verifyPassword (password, record) {
  if (typeof password !== 'string' || !record || !record.salt || !record.hash || !record.iterations) return false
  const actual = Buffer.from(derive(password, record.salt, record.iterations), 'hex')
  const expected = Buffer.from(record.hash, 'hex')
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected)
}

module.exports = { hashPassword, verifyPassword, ITERATIONS }