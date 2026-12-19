'use strict'

const {
  validateRegistration,
  validateLogin,
} = require('../utils/validators/userValidator')
const { validateCategories } = require('../utils/validators/categoryValidator')


const { errorResponse } = require('./utils')

function validateRequest(type, params, logger, headers) {
  const validators = {
    register: validateRegistration,
    login: validateLogin,
    category: validateCategories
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