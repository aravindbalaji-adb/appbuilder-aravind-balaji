'use strict'

const typeDefs = `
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

  
  type BrandFacet {
  name: String!
  count: Int!
  }

  type ProductsResponse {
    message: String
    products: [Product]
    pagination: Pagination
    brandFacets: [BrandFacet!]
  }
  

  type Query {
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