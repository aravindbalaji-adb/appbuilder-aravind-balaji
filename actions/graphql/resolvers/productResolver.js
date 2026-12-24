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

async function resolveCategory(client, category) {
  const value = category.trim()

  if (!value) return null

  const regex = {
    $regex: `^${escapeRegex(value)}$`,
    $options: 'i'
  }

  return getDocumentFromCollection(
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


function normalizeBrands(brands) {
  if (!Array.isArray(brands)) {
    return []
  }

  const uniqueBrands = new Map()

  brands.forEach((brand) => {
    if (typeof brand !== 'string') return

    const value = brand.trim()

    if (!value) return

    const key = value.toLowerCase()

    if (!uniqueBrands.has(key)) {
      uniqueBrands.set(key, value)
    }
  })

  return Array.from(uniqueBrands.values())
}


function buildProductQuery(params, categoryDocument = null) {
  const query = {}

  const search = (params.search || '').trim()
  const category = (params.category || '').trim()
  const categoryId = (params.categoryId || '').trim()
  const brand = (params.brand || '').trim()

  const brands = normalizeBrands(params.brands)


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


  if (brands.length > 0) {
    query.$and = [
      {
        $or: brands.map((value) => ({
          brand: {
            $regex: `^${escapeRegex(value)}$`,
            $options: 'i'
          }
        }))
      }
    ]
  } else if (brand) {
    query.brand = {
      $regex: `^${escapeRegex(brand)}$`,
      $options: 'i'
    }
  }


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


function buildBrandFacetQuery(params, categoryDocument) {

  return buildProductQuery(
    {
      ...params,
      brand: '',
      brands: []
    },
    categoryDocument
  )
}


function extractBrandFacets(products = []) {
  const brandCounts = new Map()

  products.forEach((product) => {
    if (typeof product?.brand !== 'string') {
      return
    }

    const name = product.brand.trim()

    if (!name) return

    const key = name.toLowerCase()

    const existing = brandCounts.get(key)

    if (existing) {
      existing.count += 1
    } else {
      brandCounts.set(key, {
        name,
        count: 1
      })
    }
  })

  return Array.from(brandCounts.values())
    .sort((a, b) => a.name.localeCompare(b.name))
}


async function getBrandFacets(
  client,
  params,
  categoryDocument
) {
  const facetQuery = buildBrandFacetQuery(
    params,
    categoryDocument
  )

  const total = await countDocumentsInCollection(
    client,
    COLLECTION,
    facetQuery
  )

  if (total === 0) {
    return []
  }

  const facetProducts = await getDocumentsFromCollection(
    client,
    COLLECTION,
    facetQuery,
    {
      skip: 0,
      limit: total
    }
  )

  if (
    !Array.isArray(facetProducts) ||
    facetProducts.length !== total
  ) {
    throw new Error(
      'Unable to retrieve complete brand facets'
    )
  }

  return extractBrandFacets(facetProducts)
}


async function getProducts(params = {}, context = {}) {
  let client

  try {

    const errors = validateGetProducts(params)

    if (errors.length > 0) {
      throw new GraphQLError('Validation failed', {
        extensions: {
          code: 'BAD_USER_INPUT',
          details: errors
        }
      })
    }


    const page = Number(params.page ?? 1)
    const limit = Number(params.limit ?? 12)

    if (
      !Number.isSafeInteger(page) ||
      page < 1 ||
      !Number.isSafeInteger(limit) ||
      limit < 1 ||
      limit > 50
    ) {
      throw new GraphQLError(
        'Invalid pagination parameters',
        {
          extensions: {
            code: 'BAD_USER_INPUT'
          }
        }
      )
    }

    const skip = (page - 1) * limit


    const sort = params.sort ?? 'newest'

    if (!Object.prototype.hasOwnProperty.call(
      SORT_OPTIONS,
      sort
    )) {
      throw new GraphQLError(
        'Invalid sort option',
        {
          extensions: {
            code: 'BAD_USER_INPUT'
          }
        }
      )
    }


    client = await connectDB(context.params || {})


    let categoryDocument = null

    if (params.category && !params.categoryId) {
      categoryDocument = await resolveCategory(
        client,
        params.category
      )
    }


    const query = buildProductQuery(
      params,
      categoryDocument
    )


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


    const total = await countDocumentsInCollection(
      client,
      COLLECTION,
      query
    )

    const totalPages = Math.ceil(total / limit)


    const brandFacets = await getBrandFacets(
      client,
      params,
      categoryDocument
    )


    return {
      message: 'Products retrieved successfully',

      products,

      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage:
          page > 1 && page <= totalPages
      },

      brandFacets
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

    throw new GraphQLError(
      'Unable to retrieve products',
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

module.exports = { getProducts }