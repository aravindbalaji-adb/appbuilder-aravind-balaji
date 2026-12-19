'use strict'

const {
  validateRegistration,
  validateLogin
} = require('./validators/userValidator')

const {
  validateCategories
} = require('./validators/categoryValidator')

const { errorResponse } = require('./utils')

function validateRequest(type, params, logger, headers) {
  const validators = {
    register: validateRegistration,
    login: validateLogin,
    category: () => validateCategories(params.categories)
  }

  const validator = validators[type]

  if (!validator) {
    throw new Error(`Unknown validation type: ${type}`)
  }

  const errors = type === 'category'
    ? validator()
    : validator(params)

  if (errors.length) {
    return errorResponse(400, 'Validation failed', logger, {
      headers,
      body: { details: errors }
    })
  }

  return null
}

module.exports = { validateRequest }