'use strict'

const typeDefs = `

  input CategoryInput {
    categoryId: String!
    name: String!
    slug: String!
    title: String
    description: String
    path: String
    imageUrl: String
    sortOrder: Int!
  }


  type BulkCategoryResponse {
    success: Boolean!
    message: String!
    count: Int!
  }


  input ProductSpecificationInput {
    name: String!
    value: String!
  }


  input ProductInput {
    productId: String!
    categoryId: String!

    name: String!
    slug: String!

    title: String!
    description: String
    subtitle: String

    path: String!
    image: String

    category: String!
    subCategory: String
    brand: String!

    currency: String!

    rating: Float
    reviews: Int

    defaultVariantId: String!

    price: Float!
    offerPrice: Float!
    offerPercentage: Float

    gallery: [String!]
    specifications: [ProductSpecificationInput!]
  }


  type BulkProductResponse {
    success: Boolean!
    message: String!
    count: Int!
  }


  type Query {
    health: String!
  }


  type Mutation {

    bulkAddCategories(
      categories: [CategoryInput!]!
    ): BulkCategoryResponse!

    bulkAddProducts(
      products: [ProductInput!]!
    ): BulkProductResponse!
  }
`


const resolvers = {

  Query: {

    health: () => {
      return 'GraphQL Admin API is running'
    }
  },

  Mutation: {

    bulkAddCategories: (parent, args, context) => {
      return context.resolvers.bulkCategoryResolver.bulkAddCategories(
        parent,
        args,
        context
      )
    },

    bulkAddProducts: (parent, args, context) => {
      return context.resolvers.bulkProductResolver.bulkAddProducts(
        parent,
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