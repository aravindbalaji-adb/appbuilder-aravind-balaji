'use strict'

const { gql } = require('@apollo/server')

const typeDefs = gql`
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
  }
`

const productResolver = require('./resolvers/productResolver')

const resolvers = {
  Query: {
    products: (parent, args, context) => {
      return context.resolvers.productResolver.getProducts(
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