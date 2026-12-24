'use strict'

const SORT_OPTIONS = {
  price_asc: { price: 1, _id: 1 },
  price_desc: { price: -1, _id: 1 },
  name_asc: { name: 1, _id: 1 },
  name_desc: { name: -1, _id: 1 },
  newest: { createdAt: -1, _id: 1 },
  oldest: { createdAt: 1, _id: 1 }
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function validateGetProducts(params = {}) {
  const errors = []

  const {
    search,
    category,
    brand,
    sort = 'newest',
    page = 1,
    limit = 12,
    minPrice,
    maxPrice
  } = params

  if (
    search !== undefined &&
    (typeof search !== 'string' || search.trim().length > 100)
  ) {
    errors.push('search must be a string with maximum 100 characters')
  }

  if (
    category !== undefined &&
    (typeof category !== 'string' || category.trim().length > 100)
  ) {
    errors.push('category must be a string with maximum 100 characters')
  }

  if (
    brand !== undefined &&
    (typeof brand !== 'string' || brand.trim().length > 100)
  ) {
    errors.push('brand must be a string with maximum 100 characters')
  }

  if (params.categories !== undefined) {
    if (
      !Array.isArray(params.categories) ||
      params.categories.some(
        value =>
          typeof value !== 'string' ||
          !value.trim()
      )
    ) {
      errors.push(
        'categories must be an array of non-empty strings'
      )
    }
  }
  if (params.brands !== undefined) {
    if (!Array.isArray(params.brands)) {
      errors.push('brands must be an array')
    } else if (
      params.brands.some(
        (brand) =>
          typeof brand !== 'string' ||
          !brand.trim()
      )
    ) {
      errors.push(
        'brands must contain non-empty strings'
      )
    }
  }

  if (!Object.prototype.hasOwnProperty.call(SORT_OPTIONS, sort)) {
    errors.push(
      `sort must be one of: ${Object.keys(SORT_OPTIONS).join(', ')}`
    )
  }

  if (
    String(page).trim() === '' ||
    !Number.isSafeInteger(Number(page)) ||
    Number(page) < 1 ||
    Number(page) > 10000
  ) {
    errors.push('page must be between 1 and 10000')
  }

  if (
    String(limit).trim() === '' ||
    !Number.isSafeInteger(Number(limit)) ||
    Number(limit) < 1 ||
    Number(limit) > 100
  ) {
    errors.push('limit must be between 1 and 100')
  }

  if (
    minPrice !== undefined &&
    (
      minPrice === null ||
      String(minPrice).trim() === '' ||
      !Number.isFinite(Number(minPrice)) ||
      Number(minPrice) < 0
    )
  ) {
    errors.push('minPrice must be a valid non-negative number')
  }

  if (
    maxPrice !== undefined &&
    (
      maxPrice === null ||
      String(maxPrice).trim() === '' ||
      !Number.isFinite(Number(maxPrice)) ||
      Number(maxPrice) < 0
    )
  ) {
    errors.push('maxPrice must be a valid non-negative number')
  }

  if (
    minPrice !== undefined &&
    maxPrice !== undefined &&
    minPrice !== null &&
    maxPrice !== null &&
    String(minPrice).trim() !== '' &&
    String(maxPrice).trim() !== '' &&
    Number.isFinite(Number(minPrice)) &&
    Number.isFinite(Number(maxPrice)) &&
    Number(minPrice) > Number(maxPrice)
  ) {
    errors.push('minPrice cannot exceed maxPrice')
  }

  return errors
}

module.exports = {
  validateGetProducts,
  SORT_OPTIONS,
  escapeRegex
}