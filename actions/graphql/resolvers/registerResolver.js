'use strict'

const { Core } = require('@adobe/aio-sdk')

const connectDB = require('../../utils/config')

const { hashPassword } = require('../../utils/credentials')

const {
  normalizeEmail,
  validateRegistration
} = require('../../utils/validators/userValidator')

const {
  getDocumentFromCollection,
  addDocumentToCollection
} = require('../../utils/db')

const {
  isDuplicateKeyError
} = require('../../utils/utils')

function createRegistrationError(message, code) {
  const error = new Error(message)
  error.code = code
  return error
}

function validateRegistrationInput(input = {}) {
  const errors = validateRegistration(input)

  if (errors.length > 0) {
    throw createRegistrationError(
      errors[0],
      'BAD_USER_INPUT'
    )
  }

  return {
    username: input.username.trim(),
    email: normalizeEmail(input.email),
    password: input.password
  }
}

async function registerUser(
  parent,
  args,
  context
) {
  const params = context.params

  const logger = Core.Logger('graphql-register', {
    level: params.LOG_LEVEL || 'info'
  })

  const {
    username,
    email,
    password
  } = validateRegistrationInput(args.input)

  let connection

  try {
    connection = await connectDB(params)

    const existingUser = await getDocumentFromCollection(
      connection,
      'users',
      { email }
    )

    if (existingUser) {
      throw createRegistrationError(
        'Email already registered',
        'CONFLICT'
      )
    }

    const now = new Date().toISOString()

    const user = {
      username,
      email,
      password: hashPassword(
        password,
        params.ENCRYPTION_KEY
      ),
      createdAt: now,
      updatedAt: now
    }

    const result = await addDocumentToCollection(
      connection,
      'users',
      user
    )

    if (!result.insertedId) {
      throw new Error(
        'User insertion did not return an insertedId'
      )
    }

    return {
      success: true,
      message: 'Registration successful!'
    }

  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw createRegistrationError(
        'Email already registered',
        'CONFLICT'
      )
    }

    if (
      error.code === 'CONFLICT' ||
      error.code === 'BAD_USER_INPUT'
    ) {
      throw error
    }

    logger.error(`Registration failed: ${error.message}`)

    throw createRegistrationError(
      'Unable to complete registration',
      'INTERNAL_SERVER_ERROR'
    )

  } finally {
    if (connection) {
      await connection.close().catch(error => {
        logger.error(
          `Database close failed: ${error.message}`
        )
      })
    }
  }
}

module.exports = {
  registerUser
}