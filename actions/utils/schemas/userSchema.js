'use strict'

const userSchema = {
  username: { type: 'string', required: true, min: 3, max: 50 },
  email: { type: 'string', required: true, unique: true },
  password: { type: 'string', required: true, min: 8, max: 128 }
}

module.exports = { userSchema }
