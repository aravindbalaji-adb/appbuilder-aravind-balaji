'use strict'

const { Core } = require('@adobe/aio-sdk')
const { GraphQLError } = require('graphql')

const connectDB = require('../../utils/config')

const {
  addDocumentsToCollection
} = require('../../utils/db')

const {
  validateRequest
} = require('../../utils/validation')

async function bulkAddCategories(parent, args, context) {
  const params = context.params

  const logger = Core.Logger('graphql-bulk-category', {
    level: params.LOG_LEVEL || 'info'
  })

  const categories = args.categories || []


  const validationError = validateRequest(
    'category',
    {
      ...params,
      categories
    },
    logger,
    {}
  )

  if (validationError) {
    throw new GraphQLError(
      'Invalid category data',
      {
        extensions: {
          code: 'BAD_USER_INPUT'
        }
      }
    )
  }

  let connection

  try {

    const now = new Date().toISOString()

    const documents = categories.map(category => ({
      categoryId: category.categoryId.trim(),
      name: category.name.trim(),
      slug: category.slug.trim(),
      title: category.title || '',
      description: category.description || '',
      path: category.path || '',
      imageUrl: category.imageUrl || '',
      sortOrder: Number(category.sortOrder),
      createdAt: now,
      updatedAt: now
    }))


    connection = await connectDB(params)


    await addDocumentsToCollection(
      connection,
      'categories',
      documents
    )

    logger.info(
      `Categories added successfully: ${documents.length}`
    )

    return {
      success: true,
      message: 'Categories added successfully',
      count: documents.length
    }

  } catch (error) {
    logger.error(
      `Category insertion failed: ${error.message}`
    )

    throw new GraphQLError(
      'Unable to add categories',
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
  bulkAddCategories
}