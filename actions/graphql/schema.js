'use strict'

const typeDefs = `

  type UserProfile {
  email: String
  username: String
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


  type ProductSpecification {
    name: String
    value: String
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

    // Categories
    categories: (parent, args, context) => {
      return context.resolvers.categoryResolver.getCategories(
        args,
        context
      )
    },

    // Products - PLP
    products: (parent, args, context) => {
      return context.resolvers.productResolver.getProducts(
        args,
        context
      )
    },

    // Product Details - PDP
    productDetails: (parent, args, context) => {
      return context.resolvers.productDetailsResolver.getProductDetails(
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