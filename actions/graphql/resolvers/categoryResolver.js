'use strict'

const { GraphQLError } = require('graphql')
const connectDB = require('../../utils/config')

const {
  getDocumentsFromCollection
} = require('../../utils/db')

const COLLECTION = 'categories'

// Escape special regex characters
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// Build category query
function buildCategoryQuery(params = {}) {
  const query = {}

  const fields = [
    'path',
    'title',
    'description',
    'categoryId',
    'name',
    'slug',
    'imageUrl'
  ]

  // Exact filtering (case-insensitive)
  for (const field of fields) {
    if (params[field] !== undefined && params[field] !== null) {
      if (typeof params[field] !== 'string') {
        throw new GraphQLError(`${field} must be a string`, {
          extensions: { code: 'BAD_USER_INPUT' }
        })
      }

      const value = params[field].trim()

      if (value) {
        query[field] = {
          $regex: `^${escapeRegex(value)}$`,
          $options: 'i'
        }
      }
    }
  }

  // Filter by sortOrder
  if (params.sortOrder !== undefined && params.sortOrder !== null) {
    query.sortOrder = params.sortOrder
  }

  // Search categories
  if (params.search) {
    const search = params.search.trim()

    if (search) {
      const regex = {
        $regex: escapeRegex(search),
        $options: 'i'
      }

      query.$or = [
        { name: regex },
        { title: regex },
        { description: regex },
        { slug: regex }
      ]
    }
  }

  return query
}

// GraphQL Category Resolver
async function getCategories(params = {}, context = {}) {
  let client

  try {
    // Validate sort
    const sort = (params.sort || 'ASC').toUpperCase()

    if (!['ASC', 'DESC'].includes(sort)) {
      throw new GraphQLError(
        'sort must be ASC or DESC',
        {
          extensions: {
            code: 'BAD_USER_INPUT'
          }
        }
      )
    }

    // Build database query
    const query = buildCategoryQuery(params)

    // Sort by sortOrder
    const sortOptions = {
      sortOrder: sort === 'ASC' ? 1 : -1
    }

    // Connect database
    client = await connectDB(context.params || {})

    // Fetch categories
    const categories = await getDocumentsFromCollection(
      client,
      COLLECTION,
      query,
      {
        sort: sortOptions
      }
    )

    return categories

  } catch (error) {
    if (context.logger) {
      context.logger.error(
        `Get categories failed: ${error.stack || error.message}`
      )
    }

    if (error instanceof GraphQLError) {
      throw error
    }

    throw new GraphQLError(
      'Unable to retrieve categories',
      {
        extensions: {
          code: 'INTERNAL_SERVER_ERROR'
        }
      }
    )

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

module.exports = {
  getCategories
}