'use strict'

const { Core } = require('@adobe/aio-sdk')
const { GraphQLError } = require('graphql')

const connectDB = require('../../utils/config')

const {
  addDocumentsToCollection
} = require('../../utils/db')

const {
  validateProducts
} = require('../../utils/validators/productValidator')

async function bulkAddProducts(parent, args, context) {
  const params = context.params

  const logger = Core.Logger('graphql-bulk-product', {
    level: params.LOG_LEVEL || 'info'
  })

  const products = args.products || []

  const validationErrors = validateProducts(products)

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

    const now = new Date().toISOString()

    const documents = products.map(product => ({
      productId: product.productId.trim(),
      categoryId: product.categoryId.trim(),

      name: product.name.trim(),
      slug: product.slug.trim(),

      title: product.title.trim(),
      description: product.description || '',
      subtitle: product.subtitle || '',

      path: product.path.trim(),
      image: product.image || '',

      category: product.category.trim(),
      subCategory: product.subCategory || '',
      brand: product.brand.trim(),

      currency: product.currency.trim(),

      rating: product.rating ?? 0,
      reviews: product.reviews ?? 0,

      defaultVariantId: product.defaultVariantId.trim(),

      price: product.price,
      offerPrice: product.offerPrice,
      offerPercentage: product.offerPercentage ?? 0,

      gallery: product.gallery || [],
      specifications: product.specifications || [],

      createdAt: now,
      updatedAt: now
    }))


    connection = await connectDB(params)


    await addDocumentsToCollection(
      connection,
      'products',
      documents
    )

    logger.info(
      `Products added successfully: ${documents.length}`
    )

    return {
      success: true,
      message: 'Products added successfully',
      count: documents.length
    }

  } catch (error) {
    logger.error(
      `Product insertion failed: ${error.message}`
    )

    if (error instanceof GraphQLError) {
      throw error
    }

    throw new GraphQLError(
      'Unable to add products',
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
  bulkAddProducts
}