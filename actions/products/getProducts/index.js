'use strict'

const { Core } = require('@adobe/aio-sdk')
const connectDB = require('../../utils/config')

const {
  getDocumentFromCollection,
  getDocumentsFromCollection,
  countDocumentsInCollection
} = require('../../utils/db')

const { successResponse, errorResponse } = require('../../utils/utils')
const { corsHeaders } = require('../../utils/http')
const { validateRequest } = require('../../utils/validation')

const {
  escapeRegex,
  SORT_OPTIONS
} = require('../../utils/validators/getProductValidator')

const COLLECTION = 'products'
const CATEGORY_COLLECTION = 'categories'

// Find category dynamically
async function resolveCategory(client, category) {
  const value = category.trim()

  if (!value) {
    return null
  }

  const regex = {
    $regex: `^${escapeRegex(value)}$`,
    $options: 'i'
  }

  const categoryDocument = await getDocumentFromCollection(
    client,
    CATEGORY_COLLECTION,
    {
      $or: [
        { name: regex },
        { slug: regex },
        { categoryId: value },
        { id: value }
      ]
    }
  )

  return categoryDocument
}

// Build product query
function buildProductQuery(params, categoryDocument = null) {
  const query = {}

  const search = (params.search || '').trim()
  const category = (params.category || '').trim()
  const categoryId = (params.categoryId || '').trim()
  const brand = (params.brand || '').trim()

  // Search by name or title
  if (search) {
    const regex = {
      $regex: escapeRegex(search),
      $options: 'i'
    }

    query.$or = [
      { name: regex },
      { title: regex }
    ]
  }

  // Filter by category ID
  if (categoryId) {
    query.categoryId = categoryId
  } else if (category) {
    if (categoryDocument) {
      const resolvedId =
        categoryDocument.categoryId || categoryDocument.id

      if (resolvedId) {
        query.categoryId = resolvedId
      } else {
        query.category = {
          $regex: `^${escapeRegex(category)}$`,
          $options: 'i'
        }
      }
    } else {
      // Fallback to the stored product category value
      query.category = {
        $regex: `^${escapeRegex(category)}$`,
        $options: 'i'
      }
    }
  }

  // Filter by brand
  if (brand) {
    query.brand = {
      $regex: `^${escapeRegex(brand)}$`,
      $options: 'i'
    }
  }

  // Price filtering
  if (
    params.minPrice !== undefined ||
    params.maxPrice !== undefined
  ) {
    query.price = {}

    if (params.minPrice !== undefined) {
      query.price.$gte = Number(params.minPrice)
    }

    if (params.maxPrice !== undefined) {
      query.price.$lte = Number(params.maxPrice)
    }
  }

  return query
}

// GET - Retrieve products
async function getProducts(params = {}) {
  const logger = Core.Logger('product', {
    level: params.LOG_LEVEL || 'info'
  })

  const headers = corsHeaders(params)

  let client

  try {
    // Validate HTTP method
    const method = (params.__ow_method || 'GET').toUpperCase()

    if (method !== 'GET') {
      return errorResponse(
        405,
        'Method not allowed',
        logger,
        { headers }
      )
    }

    // Validate request
    const validationError = validateRequest(
      'getProducts',
      params,
      logger,
      headers
    )

    if (validationError) {
      logger.info(
        `Product validation result: ${JSON.stringify(validationError)}`
      )

      return validationError
    }

    // Pagination
    const page = Number(params.page ?? 1)
    const limit = Number(params.limit ?? 12)
    const skip = (page - 1) * limit

    // Sorting
    const sort = params.sort ?? 'newest'

    logger.info('Starting database connection')

    client = await connectDB(params)

    logger.info('Database connected successfully')

    // Resolve category dynamically
    let categoryDocument = null

    if (params.category && !params.categoryId) {
      categoryDocument = await resolveCategory(
        client,
        params.category
      )

      logger.info(
        `Resolved category ID: ${
          categoryDocument?.categoryId ||
          categoryDocument?.id ||
          'not found'
        }`
      )
    }

    // Build product query
    const query = buildProductQuery(
      params,
      categoryDocument
    )

    logger.info(`Product query: ${JSON.stringify(query)}`)
    logger.info(`Pagination: page=${page}, limit=${limit}, skip=${skip}`)
    logger.info(`Sorting: ${sort}`)

    // Retrieve products
    const products = await getDocumentsFromCollection(
      client,
      COLLECTION,
      query,
      {
        sort: SORT_OPTIONS[sort],
        skip,
        limit,
        projection: {
          _id: 0,
          productId: 1,
          categoryId: 1,
          name: 1,
          slug: 1,
          title: 1,
          description: 1,
          subtitle: 1,
          path: 1,
          image: 1,
          category: 1,
          subCategory: 1,
          brand: 1,
          currency: 1,
          rating: 1,
          reviews: 1,
          defaultVariantId: 1,
          price: 1,
          offerPrice: 1,
          offerPercentage: 1,
          createdAt: 1
        }
      }
    )

    // Count matching products
    const total = await countDocumentsInCollection(
      client,
      COLLECTION,
      query
    )

    const totalPages = Math.ceil(total / limit)

    logger.info(`Products retrieved: ${products.length}`)
    logger.info(`Total matching products: ${total}`)

    return successResponse(
      200,
      {
        message: 'Products retrieved successfully',
        products,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1 && page <= totalPages
        }
      },
      headers
    )

  } catch (error) {
    logger.error(
      `Get products failed: ${error.stack || error.message}`
    )

    return errorResponse(
      500,
      'Internal server error',
      logger,
      { headers }
    )

  } finally {
    if (client) {
      try {
        await client.close()
      } catch (error) {
        logger.error(
          `Database close failed: ${error.message}`
        )
      }
    }
  }
}

exports.main = getProducts