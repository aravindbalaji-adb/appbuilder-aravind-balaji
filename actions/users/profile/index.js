'use strict'

const { authMiddleware } = require('../../utils/authMiddleware')
const { successResponse } = require('../../utils/utils')

async function profile(params, user) {
  return successResponse(200, {
    message: 'Profile accessed successfully',
    user: {
      userId: user.sub,
      email: user.email,
      username: user.username
    }
  })
}

exports.main = authMiddleware(profile)
