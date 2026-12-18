'use strict'

const {
  validateRegistration,
  validateLogin
} = require('../../schemas/userSchema')

const { errorResponse } = require('./utils')

function validateRequest(type, params, logger, headers) {
  const validators = {
    register: validateRegistration,
    login: validateLogin
  }

  const validator = validators[type]

  if (!validator) {
    throw new Error(`Unknown validation type: ${type}`)
  }

  const errors = validator(params)

  if (errors.length) {
    return errorResponse(400, 'Validation failed', logger, {
      headers,
      body: { details: errors }
    })
  }

  return null
}

module.exports = { validateRequest }