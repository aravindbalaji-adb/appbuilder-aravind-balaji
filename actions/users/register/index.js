'use strict'

const { Core } = require('@adobe/aio-sdk')
const { response, guardMethod } = require('../../../utils/http')
const { connect, findUserByEmail, isDuplicateKeyError } = require('../../../utils/database')
const { hashPassword } = require('../../../utils/password')
const { validateRegistration, buildUserDocument, toPublicUser, normalizeEmail } = require('../../../schemas/userSchema')

async function main (params) {
  const logger = Core.Logger('users-register', { level: params.LOG_LEVEL || 'info' })
  const early = guardMethod(params)
  if (early) return early

  const errors = validateRegistration(params)
  if (errors.length) return response(params, 400, { error: 'Validation failed', details: errors })

  let connection
  try {
    connection = await connect(params)
    const email = normalizeEmail(params.email)

    if (await findUserByEmail(connection.users, email)) {
      return response(params, 409, { error: 'Email already registered' })
    }

    const doc = buildUserDocument({
      username: params.username,
      email,
      passwordRecord: hashPassword(params.password)
    })
    const result = await connection.users.insertOne(doc)
    doc._id = result.insertedId

    return response(params, 201, { message: 'User registered successfully', user: toPublicUser(doc) })
  } catch (error) {
    if (isDuplicateKeyError(error)) return response(params, 409, { error: 'Email already registered' })
    logger.error(`register failed: ${error.message}`)
    return response(params, 500, params.LOG_LEVEL === 'debug'
      ? { error: 'Internal server error', cause: error.message }
      : { error: 'Internal server error' })
  } finally {
    if (connection) await connection.close().catch(() => {})
  }
}

exports.main = main
