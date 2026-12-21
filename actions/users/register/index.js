'use strict'

const { Core } = require('@adobe/aio-sdk')
const { corsHeaders } = require('../../utils/http')
const connectDB = require('../../utils/config')
const { hashPassword } = require('../../utils/credentials')
const { normalizeEmail } = require('../../utils/validators/userValidator')
const { errorResponse, successResponse, isDuplicateKeyError } = require('../../utils/utils')

const {
  getDocumentFromCollection,
  addDocumentToCollection
} = require('../../utils/db')
const { validateRequest } = require('../../utils/validation')

async function register(params) {
  const logger = Core.Logger('users-register', { level: params.LOG_LEVEL || 'info' })
 
  const headers = corsHeaders(params)
  // Handle CORS preflight
  const method = String(params.__ow_method || '').toUpperCase()

  if (method === 'OPTIONS') {
    return {
      statusCode: 204,
      headers,
      body: ''
    }
  }

  const validationError = validateRequest(
    'register',
    params,
    logger,
    headers
  )

  if (validationError) return validationError

  let connection

  try {
    connection = await connectDB(params)

    const email = normalizeEmail(params.email)

    // Check existing user
    const existingUser = await getDocumentFromCollection(
      connection,
      'users',
      { email }
    )

    if (existingUser) {
      return errorResponse(409, 'Email already registered', logger, {
        headers
      })
    }

    const now = new Date().toISOString()

    const user = {
      username: params.username.trim(),
      email,
      password: hashPassword(params.password, params.ENCRYPTION_KEY),
      createdAt: now,
      updatedAt: now
    }

    // Insert new user
    const result = await addDocumentToCollection(
      connection,
      'users',
      user
    )

    if (result.insertedId) {
      return successResponse(201, {
        message: 'User registered successfully'
      }, headers)
    }

    throw new Error('User insertion did not return an insertedId')

  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return errorResponse(409, 'Email already registered', logger, {
        headers
      })
    }

    logger.error(`register failed: ${error.message}`)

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

exports.main = register