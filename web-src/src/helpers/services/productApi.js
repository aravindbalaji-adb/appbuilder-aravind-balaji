import { postRequest } from '../api'

const PRODUCT_FIELDS = `
  productId
  name
  slug
  path
  image
  brand
  currency
  rating
  reviews
  subtitle
  price
  offerPrice
  category
`

const PAGINATION_FIELDS = `
  page
  limit
  total
  totalPages
  hasNextPage
  hasPreviousPage
`


const ALLOWED_SORTS = [
  'price_asc',
  'price_desc'
]


function normalizeBrands(brands = []) {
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


function normalizePagination(page, limit) {
  const parsedPage = Number(page)
  const parsedLimit = Number(limit)

  const safePage =
    Number.isSafeInteger(parsedPage) && parsedPage > 0
      ? parsedPage
      : 1

  const safeLimit =
    Number.isSafeInteger(parsedLimit) && parsedLimit > 0
      ? Math.min(parsedLimit, 50)
      : 10

  return {
    page: safePage,
    limit: safeLimit
  }
}


function validatePriceRange(minPrice, maxPrice) {
  const hasMin = minPrice !== undefined && minPrice !== null
  const hasMax = maxPrice !== undefined && maxPrice !== null

  if (hasMin && (!Number.isFinite(minPrice) || minPrice < 0)) {
    throw new Error('Invalid minimum price')
  }

  if (hasMax && (!Number.isFinite(maxPrice) || maxPrice < 0)) {
    throw new Error('Invalid maximum price')
  }

  if (hasMin && hasMax && minPrice > maxPrice) {
    throw new Error(
      'Minimum price cannot exceed maximum price'
    )
  }
}

function buildProductsQuery(filters = {}) {
  const {
    search = '',
    category = '',
    categoryId = '',
    brand = '',
    brands = [],
    minPrice,
    maxPrice,
    page = 1,
    limit = 10,
    sort = ''
  } = filters

  const args = []


  if (typeof search === 'string' && search.trim()) {
    args.push(
      `search: ${JSON.stringify(search.trim())}`
    )
  }

  if (typeof category === 'string' && category.trim()) {
    args.push(
      `category: ${JSON.stringify(category.trim())}`
    )
  }


  if (typeof categoryId === 'string' && categoryId.trim()) {
    args.push(
      `categoryId: ${JSON.stringify(categoryId.trim())}`
    )
  }


  const selectedBrands = normalizeBrands(brands)

  if (selectedBrands.length > 0) {
    args.push(
      `brands: ${JSON.stringify(selectedBrands)}`
    )
  } else if (
    typeof brand === 'string' &&
    brand.trim()
  ) {
    // Backward compatibility for single-brand filtering
    args.push(
      `brand: ${JSON.stringify(brand.trim())}`
    )
  }


  validatePriceRange(minPrice, maxPrice)

  if (minPrice !== undefined && minPrice !== null) {
    args.push(`minPrice: ${minPrice}`)
  }

  if (maxPrice !== undefined && maxPrice !== null) {
    args.push(`maxPrice: ${maxPrice}`)
  }


  const pagination = normalizePagination(page, limit)

  args.push(`page: ${pagination.page}`)
  args.push(`limit: ${pagination.limit}`)


  if (ALLOWED_SORTS.includes(sort)) {
    args.push(
      `sort: ${JSON.stringify(sort)}`
    )
  }


  return `
    query GetProducts {
      products(${args.join(', ')}) {
        message

        products {
          ${PRODUCT_FIELDS}
        }

        pagination {
          ${PAGINATION_FIELDS}
        }
        
        brandFacets {
        name
        count
      }
      }
    }
  `
}


function unwrapResponse(response) {
  let result = response

  for (let index = 0; index < 2; index++) {
    if (
      !result ||
      typeof result !== 'object' ||
      !Object.prototype.hasOwnProperty.call(result, 'body')
    ) {
      break
    }

    result = typeof result.body === 'string'
      ? JSON.parse(result.body)
      : result.body
  }

  return result
}



function handleGraphQLErrors(result) {
  if (!Array.isArray(result?.errors) || result.errors.length === 0) {
    return
  }

  const graphqlError = result.errors[0]

  const error = new Error(
    graphqlError?.message || 'Unable to load products'
  )

  error.code = graphqlError?.extensions?.code
  error.details = graphqlError?.extensions?.details

  if (
    error.code === 'UNAUTHENTICATED' ||
    error.code === 'UNAUTHORIZED'
  ) {
    error.status = 401
  }

  throw error
}


export async function getProducts(filters = {}) {


  const query = buildProductsQuery(filters)


  const response = await postRequest(
    'graphql',
    {
      query
    },
    {},
    true
  )

  const result = unwrapResponse(response)

  handleGraphQLErrors(result)


  const data = result?.data?.products

  if (!data) {
    throw new Error('Invalid products response')
  }

  const requestedPagination = normalizePagination(
    filters.page ?? 1,
    filters.limit ?? 10
  )

  const pagination = data.pagination || {}



  return {
    message: data.message || '',

    products: Array.isArray(data.products)
      ? data.products
      : [],

    pagination: {
      page: pagination.page ?? requestedPagination.page,
      limit: pagination.limit ?? requestedPagination.limit,
      total: pagination.total ?? 0,
      totalPages: pagination.totalPages ?? 0,
      hasNextPage: pagination.hasNextPage ?? false,
      hasPreviousPage: pagination.hasPreviousPage ?? false
    },
    brandFacets: Array.isArray(data.brandFacets)
      ? data.brandFacets
      : []
  }
}