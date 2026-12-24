'use strict'

const { Core } = require('@adobe/aio-sdk')
const { GraphQLError } = require('graphql')

const connectDB = require('../../utils/config')

const {
  addDocumentsToCollection
} = require('../../utils/db')

const {
  validateCategories
} = require('../../utils/validators/categoryValidator')

/* ========================================
   BULK ADD CATEGORIES
======================================== */

async function bulkAddCategories(parent, args, context) {
  const params = context.params || {}

  const logger = Core.Logger('graphql-bulk-category', {
    level: params.LOG_LEVEL || 'info'
  })

  const categories = args.categories || []

  /* ========================================
     VALIDATE CATEGORIES
  ======================================== */

  const validationErrors = validateCategories(categories)

  if (validationErrors.length > 0) {
    throw new GraphQLError(
      validationErrors[0],
      {
        extensions: {
          code: 'BAD_USER_INPUT',
          details: validationErrors
        }
      }
    )
  }

  let connection

  try {
    /* ======================================
       PREPARE DOCUMENTS
    ====================================== */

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

    /* ======================================
       CONNECT DATABASE
    ====================================== */

    connection = await connectDB(params)

    /* ======================================
       INSERT CATEGORIES
    ====================================== */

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
      `Category insertion failed: ${error.stack || error.message}`
    )

    if (error instanceof GraphQLError) {
      throw error
    }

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
      try {
        await connection.close()
      } catch (error) {
        logger.error(
          `Database close failed: ${error.message}`
        )
      }
    }
  }
}

module.exports = {
  bulkAddCategories
}