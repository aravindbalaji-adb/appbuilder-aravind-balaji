'use strict'

const { Core } = require('@adobe/aio-sdk')
const { GraphQLError } = require('graphql')
const jwt = require('jsonwebtoken')

const connectDB = require('../../utils/config')

const {
  validateLogin,
  normalizeEmail
} = require('../../utils/validators/userValidator')

const {
  getDocumentFromCollection
} = require('../../utils/db')

const {
  verifyPassword
} = require('../../utils/credentials')

async function loginUser(parent, args, context) {
  const params = context.params

  const logger = Core.Logger('graphql-login', {
    level: params.LOG_LEVEL || 'info'
  })

  const input = args.input || {}

  const errors = validateLogin(input)

  if (errors.length > 0) {
    throw new GraphQLError(errors[0], {
      extensions: {
        code: 'BAD_USER_INPUT'
      }
    })
  }

  const email = normalizeEmail(input.email)
  const password = input.password

  let connection

  try {

    connection = await connectDB(params)

    const user = await getDocumentFromCollection(
      connection,
      'users',
      { email }
    )

    if (!user) {
      throw new GraphQLError(
        'Invalid email or password',
        {
          extensions: {
            code: 'INVALID_CREDENTIALS'
          }
        }
      )
    }

    const isValidPassword = verifyPassword(
      password,
      user.password,
      params.ENCRYPTION_KEY
    )

    if (!isValidPassword) {
      throw new GraphQLError(
        'Invalid email or password',
        {
          extensions: {
            code: 'INVALID_CREDENTIALS'
          }
        }
      )
    }


    if (!params.JWT_SECRET) {
      throw new Error('JWT secret is not configured')
    }

    const token = jwt.sign(
      {
        userId: String(user._id),
        email: user.email,
        username: user.username
      },
      params.JWT_SECRET,
      {
        expiresIn: '1h',
        algorithm: 'HS256'
      }
    )


    return {
      success: true,
      message: 'Login successful',
      token
    }

  } catch (error) {
    if (error instanceof GraphQLError) {
      throw error
    }

    logger.error(
      `Login failed: ${error.message}`
    )

    throw new GraphQLError(
      'Unable to complete login',
      {
        extensions: {
          code: 'INTERNAL_SERVER_ERROR'
        }
      }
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
  loginUser
}