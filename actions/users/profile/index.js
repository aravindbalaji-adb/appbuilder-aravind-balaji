'use strict'

const { authMiddleware } = require('../../utils/authMiddleware')
const { successResponse } = require('../../utils/utils')
const { corsHeaders } = require('../../utils/http')
async function profile(params, user) {
  const headers = corsHeaders(params)
  return successResponse(200, {
    message: 'Profile accessed successfully',
    user: {
      userId: user.sub,
      email: user.email,
      username: user.username
    }
  }, headers)
}

exports.main = authMiddleware(profile)
