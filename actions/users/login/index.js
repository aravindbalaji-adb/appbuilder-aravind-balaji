'use strict'

const { Core } = require('@adobe/aio-sdk')
const connectDB = require('../../utils/config')
const { verifyPassword } = require('../../utils/credentials')
const { generateToken } = require('../../utils/jwt')
const { validateLogin, normalizeEmail } = require('../../../schemas/userSchema')
const { errorResponse, successResponse } = require('../../utils/utils')
const { getDocumentFromCollection } = require('../../utils/db')
const { validateRequest } = require('../../utils/validation')
const { corsHeaders } = require('../../utils/http')

async function main(params) {
  const logger = Core.Logger('users-login', { level: params.LOG_LEVEL || 'info' })
  const headers = corsHeaders(params)
  const validationError = validateRequest(
    'login',
    params,
    logger,
    headers
  )

  if (validationError) return validationError
  let connection

  try {
    connection = await connectDB(params)

    const email = normalizeEmail(params.email)

    // Find user by email
    const user = await getDocumentFromCollection(
      connection,
      'users',
      { email }
    )

    // Verify password
    let valid = false

    if (user) {
      valid = verifyPassword(
        params.password,
        user.passwordRecord,
        params.ENCRYPTION_KEY
      )
    }

    if (!valid) {
      return errorResponse(401, 'Invalid email or password', logger, { headers })
    }

    // Generate JWT token
    const token = generateToken(user, {
      secret: params.JWT_SECRET,
      expiresIn: params.JWT_EXPIRES_IN
    })

    return successResponse(200, {
      message: 'Login successful',
      token
    }, headers)

  } catch (error) {
    logger.error(`login failed: ${error.message}`)

    return errorResponse(500, 'Internal server error', logger, {
      headers,
      body: params.LOG_LEVEL === 'debug'
        ? { cause: error.message }
        : {}
    })

  } finally {
    if (connection) {
      await connection.close().catch(error => {
        logger.error(`Database close failed: ${error.message}`)
      })
    }
  }
}

exports.main = main