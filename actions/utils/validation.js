'use strict'

const {
  validateRegistration,
  validateLogin
} = require('./validators/userValidator')

const { validateProducts } = require('./validators/productValidator')
const { validateCategories } = require('./validators/categoryValidator')
const { validateGetProducts } = require('./validators/getProductValidator')
const { errorResponse } = require('./utils')

function validateRequest(type, params, logger, headers) {

  const validators = {
    register: () => validateRegistration(params),
    login: () => validateLogin(params),
    category: () => validateCategories(params.categories),
    product: () => validateProducts(params.products),
    getProducts: () => validateGetProducts(params)

  }

  const validator = validators[type]

  if (!validator) {
    throw new Error(`Unknown validation type: ${type}`)
  }

  const errors = validator()

  if (errors.length > 0) {
    return errorResponse(
      400,
      'Validation failed',
      logger,
      {
        headers,
        body: { details: errors }
      }
    )
  }

  return null
}

module.exports = { validateRequest }