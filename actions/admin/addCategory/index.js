'use strict'

const { Core } = require('@adobe/aio-sdk')
const connectDB  = require('../../utils/config')
const { addDocumentsToCollection } = require('../../utils/db')
const { successResponse, errorResponse } = require('../../utils/utils')
const { validateRequest } = require('../../utils/validation')
const { corsHeaders } = require('../../utils/http')
async function addCategory(params) {
  const logger = Core.Logger('category', { level: params.LOG_LEVEL || 'info' })
  const headers = corsHeaders(params)

  try {
    const { categories } = params

    const validationError = validateRequest(
      'category',
      params,
      logger,
      headers
    )
    console.log("params.categories: ", params.categories);
    logger.info(`Is Array: ${Array.isArray(params.categories)}`)
    logger.info(`Category Count: ${params.categories?.length}`)

    // if (validationError) return validationError

    if (validationError) {
      logger.info(`Category validation result: ${JSON.stringify(validationError)}`)
      return validationError
    }
    const now = new Date().toISOString()

    const documents = categories.map(category => ({
      id: category.id.trim(),
      name: category.name.trim(),
      slug: category.slug.trim(),
      title: category.title || '',
      description: category.description || '',
      path: category.path || '',
      link: category.link || '',
      image: category.image || '',
      imageUrl: category.imageUrl || category['image-url'] || '',
      sortOrder: Number(category.sortOrder ?? category['sort-order']),
      createdAt: now,
      updatedAt: now
    }))

    const client = await connectDB(params)

    const result = await addDocumentsToCollection(
      client,
      'categories',
      documents
    )

    return successResponse(201, {
      message: 'Categories inserted successfully',
    }, headers)

  } catch (error) {
    logger.error('Category ingestion failed:', error)

    return errorResponse(500, 'Internal server error', logger, { headers })
  }
}

exports.main = addCategory