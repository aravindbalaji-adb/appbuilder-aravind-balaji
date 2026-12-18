'use strict'

const { Core } = require('@adobe/aio-sdk')
const { response, guardMethod } = require('../../../utils/http')
const { connect, findUserByEmail } = require('../../../utils/database')
const { verifyPassword } = require('../../../utils/credentials')
const { generateToken } = require('../../../utils/jwt')
const { validateLogin, toPublicUser, normalizeEmail } = require('../../../schemas/userSchema')
const {errorResponse, successResponse} = require('../../../utils/utils')

async function main(params) {
  const logger = Core.Logger('users-login', { level: params.LOG_LEVEL || 'info' })
  const early = guardMethod(params)
  if (early) return early

  const errors = validateLogin(params)

  if (errors.length) {
    return errorResponse(400, 'Validation failed', logger, { body: { details: errors } })
  }
  let connection
  try {
    connection = await connect(params)
    const user = await findUserByEmail(connection.users, normalizeEmail(params.email))

    let valid
    if (user) {
      valid = verifyPassword(params.password, params.ENCRYPTION_KEY)
    }

    if (!valid) return errorResponse(401, 'Invalid email or password', params)

    const token = generateToken(user, { secret: params.JWT_SECRET, expiresIn: params.JWT_EXPIRES_IN })

    return successResponse(200, {
      message: 'Login successful',
      token,
      user: toPublicUser(user)
    })
  } catch (error) {
    logger.error(`login failed: ${error.message}`)
    return errorResponse(500, 'Internal server error', logger, {
      body: params.LOG_LEVEL === 'debug' ? { cause: error.message } : {}
    })
  } finally {
    if (connection) await connection.close().catch(() => { })
  }
}

exports.main = main
