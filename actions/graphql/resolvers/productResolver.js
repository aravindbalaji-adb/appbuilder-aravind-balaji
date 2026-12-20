'use strict'

const { GraphQLError } = require('graphql')
const connectDB = require('../../utils/config')

const {
  getDocumentFromCollection,
  getDocumentsFromCollection,
  countDocumentsInCollection
} = require('../../utils/db')

const {
  validateGetProducts,
  escapeRegex,
  SORT_OPTIONS
} = require('../../utils/validators/getProductValidator')

const COLLECTION = 'products'
const CATEGORY_COLLECTION = 'categories'

// Resolve category dynamically
async function resolveCategory(client, category) {
  const value = category.trim()

  if (!value) return null

  const regex = {
    $regex: `^${escapeRegex(value)}$`,
    $options: 'i'
  }

  return await getDocumentFromCollection(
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
}

// Build product query
function buildProductQuery(params, categoryDocument = null) {
  const query = {}

  const search = (params.search || '').trim()
  const category = (params.category || '').trim()
  const categoryId = (params.categoryId || '').trim()
  const brand = (params.brand || '').trim()

  // Search by product name or title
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

  // Category filtering
  if (categoryId) {
    query.categoryId = categoryId
  } else if (category) {
    const resolvedId =
      categoryDocument?.categoryId ||
      categoryDocument?.id

    if (resolvedId) {
      query.categoryId = resolvedId
    } else {
      query.category = {
        $regex: `^${escapeRegex(category)}$`,
        $options: 'i'
      }
    }
  }

  // Brand filtering
  if (brand) {
    query.brand = {
      $regex: `^${escapeRegex(brand)}$`,
      $options: 'i'
    }
  }

  // Price filtering
  if (
    params.minPrice != null ||
    params.maxPrice != null
  ) {
    query.price = {}

    if (params.minPrice != null) {
      query.price.$gte = Number(params.minPrice)
    }

    if (params.maxPrice != null) {
      query.price.$lte = Number(params.maxPrice)
    }
  }

  return query
}

// GraphQL Product Resolver
async function getProducts(params = {}, context = {}) {
  let client

  try {
    // Reuse existing validation
    const errors = validateGetProducts(params)

    if (errors.length > 0) {
      throw new GraphQLError('Validation failed', {
        extensions: {
          code: 'BAD_USER_INPUT',
          details: errors
        }
      })
    }

    // Pagination
    const page = Number(params.page ?? 1)
    const limit = Number(params.limit ?? 12)
    const skip = (page - 1) * limit

    // Sorting
    const sort = params.sort ?? 'newest'

    // Connect database
    client = await connectDB(context.params || {})

    // Resolve category dynamically
    let categoryDocument = null

    if (params.category && !params.categoryId) {
      categoryDocument = await resolveCategory(
        client,
        params.category
      )
    }

    // Build database query
    const query = buildProductQuery(
      params,
      categoryDocument
    )

    // Retrieve products
    const products = await getDocumentsFromCollection(
      client,
      COLLECTION,
      query,
      {
        sort: SORT_OPTIONS[sort],
        skip,
        limit
      }
    )

    // Count matching products
    const total = await countDocumentsInCollection(
      client,
      COLLECTION,
      query
    )

    const totalPages = Math.ceil(total / limit)

    return {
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
    }

  } catch (error) {
    if (context.logger) {
      context.logger.error(
        `Get products failed: ${error.stack || error.message}`
      )
    }

    if (error instanceof GraphQLError) {
      throw error
    }

    throw new GraphQLError('Unable to retrieve products', {
      extensions: {
        code: 'INTERNAL_SERVER_ERROR'
      }
    })

  } finally {
    if (client) {
      try {
        await client.close()
      } catch (error) {
        if (context.logger) {
          context.logger.error(
            `Database close failed: ${error.message}`
          )
        }
      }
    }
  }
}

module.exports = { getProducts }