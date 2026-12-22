'use strict'

const { Core } = require('@adobe/aio-sdk')
const { handlePreflight } = require('../../utils/http')
const connectDB = require('../../utils/config')
const { addDocumentsToCollection } = require('../../utils/db')
const { successResponse, errorResponse } = require('../../utils/utils')
const { validateRequest } = require('../../utils/validation')
const { corsHeaders } = require('../../utils/http')

async function bulkAddCategory(params) {
  const logger = Core.Logger('category', {
    level: params.LOG_LEVEL || 'info'
  })

  const headers = corsHeaders(params)
  // Handle CORS preflight
  const preflightResponse = handlePreflight(params, headers)

  if (preflightResponse) {
    return preflightResponse
  }
  try {
    const { categories } = params

    // Validate request
    const validationError = validateRequest(
      'category',
      params,
      logger,
      headers
    )

    if (validationError) {
      logger.info(`Category validation result: ${JSON.stringify(validationError)}`)
      return validationError
    }

    logger.info(`Is Array: ${Array.isArray(categories)}`)
    logger.info(`Category Count: ${categories.length}`)

    const now = new Date().toISOString()

    // Prepare category documents
    const documents = categories.map(category => ({
      categoryId: category.categoryId.trim(),
      name: category.name.trim(),
      slug: category.slug.trim(),
      title: category.title || '',
      description: category.description || '',
      path: category.path || '',
      imageUrl: category.imageUrl || '',
      sortOrder: Number(category.sortOrder ?? category['sort-order']),
      createdAt: now,
      updatedAt: now
    }))

    // Connect to database
    const client = await connectDB(params)

    // Bulk insert categories
    await addDocumentsToCollection(
      client,
      'categories',
      documents
    )

    logger.info(`Categories added successfully: ${documents.length}`)
    return successResponse(201, {
      message: 'Categories added successfully',
      count: documents.length
    }, headers)
    

  } catch (error) {
    logger.error('Category ingestion failed:', error)

    return errorResponse(
      500,
      'Internal server error',
      logger,
      { headers }
    )
  }
}

exports.main = bulkAddCategory