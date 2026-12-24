'use strict'

const typeDefs = `


  type UserProfile {
    email: String
    username: String
  }


  input RegisterUserInput {
    username: String!
    email: String!
    password: String!
  }

  type RegisterUserResponse {
    success: Boolean!
    message: String!
  }


  input LoginUserInput {
    email: String!
    password: String!
  }

  type LoginUserResponse {
    success: Boolean!
    message: String!
    token: String!
  }


  type Category {
    categoryId: String
    name: String
    slug: String
    path: String
    title: String
    description: String
    imageUrl: String
    sortOrder: Int
  }

  input CategoryInput {
    categoryId: String!
    name: String!
    slug: String!
    title: String
    description: String
    path: String
    imageUrl: String
    sortOrder: Int
  }

  type BulkCategoryResponse {
    success: Boolean!
    message: String!
    count: Int!
  }

  type ProductSpecification {
    name: String
    value: String
  }

  input ProductSpecificationInput {
    name: String!
    value: String!
  }


  type Product {
    productId: String
    categoryId: String
    name: String
    slug: String
    path: String
    title: String
    subtitle: String
    description: String
    image: String
    gallery: [String]
    category: String
    subCategory: String
    brand: String
    currency: String
    price: Float
    offerPrice: Float
    offerPercentage: Float
    rating: Float
    reviews: Int
    defaultVariantId: String
    specifications: [ProductSpecification]
    createdAt: String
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


  type BrandFacet {
    name: String!
    count: Int!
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
    brandFacets: [BrandFacet!]
  }


  type Query {

    profile: UserProfile

    categories(
      categoryId: String
      name: String
      slug: String
      path: String
      title: String
      description: String
      imageUrl: String
      sortOrder: Int
      search: String
      sort: String
    ): [Category]

    products(
      search: String
      category: String
      categoryId: String
      brand: String
      brands: [String!]
      minPrice: Float
      maxPrice: Float
      page: Int
      limit: Int
      sort: String
    ): ProductsResponse

    productDetails(
      category: String!
      slug: String!
    ): Product
  }


  type Mutation {

    registerUser(
      input: RegisterUserInput!
    ): RegisterUserResponse!

    loginUser(
      input: LoginUserInput!
    ): LoginUserResponse!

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

    profile: (parent, args, context) => {
      return context.resolvers.profileResolver.getProfile(
        parent,
        args,
        context
      )
    },

    categories: (parent, args, context) => {
      return context.resolvers.categoryResolver.getCategories(
        args,
        context
      )
    },

    products: (parent, args, context) => {
      return context.resolvers.productResolver.getProducts(
        args,
        context
      )
    },

    productDetails: (parent, args, context) => {
      return context.resolvers.productDetailsResolver.getProductDetails(
        args,
        context
      )
    }
  },

  Mutation: {

    registerUser: (parent, args, context) => {
      return context.resolvers.registerResolver.registerUser(
        parent,
        args,
        context
      )
    },

    loginUser: (parent, args, context) => {
      return context.resolvers.loginResolver.loginUser(
        parent,
        args,
        context
      )
    },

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