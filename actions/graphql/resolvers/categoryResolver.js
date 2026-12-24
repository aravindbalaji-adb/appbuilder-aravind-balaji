'use strict'

const { GraphQLError } = require('graphql')

const connectDB = require('../../utils/config')

const {
  getDocumentsFromCollection
} = require('../../utils/db')

const {
  validateCategoryQuery
} = require('../../utils/validators/categoryValidator')

const COLLECTION = 'categories'


function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}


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


  for (const field of fields) {
    if (
      params[field] !== undefined &&
      params[field] !== null
    ) {
      const value = params[field].trim()

      if (value) {
        query[field] = {
          $regex: `^${escapeRegex(value)}$`,
          $options: 'i'
        }
      }
    }
  }


  if (
    params.sortOrder !== undefined &&
    params.sortOrder !== null
  ) {
    query.sortOrder = params.sortOrder
  }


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


async function getCategories(params = {}, context = {}) {
  let client

  try {

    const validationErrors = validateCategoryQuery(params)

    if (validationErrors.length > 0) {
      throw new GraphQLError(
        validationErrors[0],
        {
          extensions: {
            code: 'BAD_USER_INPUT'
          }
        }
      )
    }


    const sort = (params.sort || 'ASC').toUpperCase()

    const query = buildCategoryQuery(params)

    const sortOptions = {
      sortOrder: sort === 'ASC' ? 1 : -1
    }


    client = await connectDB(context.params || {})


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