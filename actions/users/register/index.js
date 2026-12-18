'use strict'

const { Core } = require('@adobe/aio-sdk')
const { corsHeaders, guardMethod } = require('../../../utils/http')
const { connect, findUserByEmail, isDuplicateKeyError } = require('../../../utils/database')
const { hashPassword } = require('../../../utils/credentials')
const { validateRegistration, buildUserDocument, toPublicUser, normalizeEmail } = require('../../../schemas/userSchema')
const {errorResponse, successResponse} = require('../../../utils/utils')

async function main (params) {
  const logger = Core.Logger('users-register', { level: params.LOG_LEVEL || 'info' })
  const early = guardMethod(params)
  if (early) {
    if (early.statusCode === 204) return successResponse(early.statusCode, early.body, early.headers)
    return errorResponse(early.statusCode, early.body.error, logger, { headers: early.headers })
  }
  const headers = corsHeaders(params)

  const errors = validateRegistration(params)
  if (errors.length) return errorResponse(400, 'Validation failed', logger, { headers, body: { details: errors } })

  let connection
  try {
    connection = await connect(params)
    const email = normalizeEmail(params.email)

    if (await findUserByEmail(connection.users, email)) {
      return errorResponse(409, 'Email already registered', logger, { headers })
    }

    const doc = buildUserDocument({
      username: params.username,
      email,
      passwordRecord: hashPassword(params.password , params.ENCRYPTION_KEY)
    })
    const result = await connection.users.insertOne(doc)
    doc._id = result.insertedId

    return successResponse(201, { message: 'User registered successfully', user: toPublicUser(doc) }, headers)
  } catch (error) {
    if (isDuplicateKeyError(error)) return errorResponse(409, 'Email already registered', logger, { headers })
    logger.error(`register failed: ${error.message}`)
    return errorResponse(500, 'Internal server error', logger, {
      headers,
      body: params.LOG_LEVEL === 'debug' ? { cause: error.message } : {}
    })
  } finally {
    if (connection) await connection.close().catch(() => {})
  }
}

exports.main = main
