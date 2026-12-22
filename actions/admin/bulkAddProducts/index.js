'use strict'

const { Core } = require('@adobe/aio-sdk')
const connectDB = require('../../utils/config')
const { addDocumentsToCollection } = require('../../utils/db')
const { successResponse, errorResponse } = require('../../utils/utils')
const { corsHeaders } = require('../../utils/http')
const { handlePreflight } = require('../../utils/http')
const { validateRequest } = require('../../utils/validation')

async function bulkAddProducts(params) {
    const logger = Core.Logger('product', {
        level: params.LOG_LEVEL || 'info'
    })

    const headers = corsHeaders(params)
  // Handle CORS preflight
  const preflightResponse = handlePreflight(params, headers)

  if (preflightResponse) {
    return preflightResponse
  }
    try {
        const { products } = params

        // Validate request
        const validationError = validateRequest(
            'product',
            params,
            logger,
            headers
        )

        if (validationError) {
            logger.info(`Product validation result: ${JSON.stringify(validationError)}`)
            return validationError
        }

        logger.info(`Is Array: ${Array.isArray(products)}`)
        logger.info(`Product Count: ${products.length}`)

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
        logger.info('Starting database connection')

        const client = await connectDB(params)

        logger.info('Database connected successfully')
        await addDocumentsToCollection(
            client,
            'products',
            documents
        )

        logger.info(
            `Products added successfully: ${documents.length}`
        )
        return successResponse(
            201,
            {
                message: 'Products added successfully',
                count: documents.length
            },
            headers
        )

    } catch (error) {
        logger.error('Product ingestion failed:', error)

        return errorResponse(
            500,
            'Internal server error',
            logger,
            { headers }
        )
    }
}

exports.main = bulkAddProducts