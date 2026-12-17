'use strict'

const { Core } = require('@adobe/aio-sdk')
const { response, guardMethod } = require('../../../utils/http')
const { connect, findUserByEmail } = require('../../../utils/database')
const { hashPassword, verifyPassword } = require('../../../utils/password')
const { generateToken } = require('../../../utils/jwt')
const { validateLogin, toPublicUser, normalizeEmail } = require('../../../schemas/userSchema')

// Hash computed for unknown emails so response time does not reveal account existence.
let dummyRecord

async function main (params) {
  const logger = Core.Logger('users-login', { level: params.LOG_LEVEL || 'info' })
  const early = guardMethod(params)
  if (early) return early

  const errors = validateLogin(params)
  if (errors.length) return response(params, 400, { error: 'Validation failed', details: errors })

  let connection
  try {
    connection = await connect(params)
    const user = await findUserByEmail(connection.users, normalizeEmail(params.email))

    let valid
    if (user) {
      valid = verifyPassword(params.password, user.password)
    } else {
      dummyRecord = dummyRecord || hashPassword('dummy-password')
      verifyPassword(params.password, dummyRecord)
      valid = false
    }
    if (!valid) return response(params, 401, { error: 'Invalid email or password' })

    const token = generateToken(user, { secret: params.JWT_SECRET, expiresIn: params.JWT_EXPIRES_IN })
    return response(params, 200, { message: 'Login successful', token, user: toPublicUser(user) })
  } catch (error) {
    logger.error(`login failed: ${error.message}`)
    return response(params, 500, params.LOG_LEVEL === 'debug'
      ? { error: 'Internal server error', cause: error.message }
      : { error: 'Internal server error' })
  } finally {
    if (connection) await connection.close().catch(() => {})
  }
}

exports.main = main
