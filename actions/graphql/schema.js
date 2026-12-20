'use strict'

const typeDefs = `
  type Product {
    productId: String
    categoryId: String
    name: String
    slug: String
    title: String
    description: String
    subtitle: String
    path: String
    image: String
    category: String
    subCategory: String
    brand: String
    currency: String
    rating: Float
    reviews: Int
    defaultVariantId: String
    price: Float
    offerPrice: Float
    offerPercentage: Float
    createdAt: String
  }

  type Pagination {
    page: Int
    limit: Int
    total: Int
    totalPages: Int
    hasNextPage: Boolean
    hasPreviousPage: Boolean
  }

  type ProductsResponse {
    message: String
    products: [Product]
    pagination: Pagination
  }

  type Category {
    path: String
    title: String
    description: String
    categoryId: String
    name: String
    slug: String
    sortOrder: Int
    imageUrl: String
  }

  type Query {
    products(
      search: String
      category: String
      categoryId: String
      brand: String
      minPrice: Float
      maxPrice: Float
      page: Int
      limit: Int
      sort: String
    ): ProductsResponse

    categories(
      path: String
      title: String
      description: String
      categoryId: String
      name: String
      slug: String
      sortOrder: Int
      imageUrl: String
      search: String
      sort: String
    ): [Category]
  }
`

const resolvers = {
  Query: {
    products: (parent, args, context) => {
      return context.resolvers.productResolver.getProducts(
        args,
        context
      )
    },

    categories: (parent, args, context) => {
      return context.resolvers.categoryResolver.getCategories(
        args,
        context
      )
    }
  }
}

module.exports = {
  typeDefs,
  resolvers
}