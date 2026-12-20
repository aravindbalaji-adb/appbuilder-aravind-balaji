'use strict'

const {
  GraphQLSchema,
  GraphQLObjectType,
  GraphQLString,
  GraphQLInt,
  GraphQLFloat,
  GraphQLBoolean,
  GraphQLList
} = require('graphql')

// Product Type
const ProductType = new GraphQLObjectType({
  name: 'Product',

  fields: {
    productId: { type: GraphQLString },
    categoryId: { type: GraphQLString },
    name: { type: GraphQLString },
    slug: { type: GraphQLString },
    title: { type: GraphQLString },
    description: { type: GraphQLString },
    subtitle: { type: GraphQLString },
    path: { type: GraphQLString },
    image: { type: GraphQLString },
    category: { type: GraphQLString },
    subCategory: { type: GraphQLString },
    brand: { type: GraphQLString },
    currency: { type: GraphQLString },
    rating: { type: GraphQLFloat },
    reviews: { type: GraphQLInt },
    defaultVariantId: { type: GraphQLString },
    price: { type: GraphQLFloat },
    offerPrice: { type: GraphQLFloat },
    offerPercentage: { type: GraphQLFloat },
    createdAt: { type: GraphQLString }
  }
})

// Pagination Type
const PaginationType = new GraphQLObjectType({
  name: 'Pagination',

  fields: {
    page: { type: GraphQLInt },
    limit: { type: GraphQLInt },
    total: { type: GraphQLInt },
    totalPages: { type: GraphQLInt },
    hasNextPage: { type: GraphQLBoolean },
    hasPreviousPage: { type: GraphQLBoolean }
  }
})

// Products Response Type
const ProductsResponseType = new GraphQLObjectType({
  name: 'ProductsResponse',

  fields: {
    message: { type: GraphQLString },

    products: {
      type: new GraphQLList(ProductType)
    },

    pagination: {
      type: PaginationType
    }
  }
})

// Root Query
 const RootQuery = new GraphQLObjectType({
  name: 'Query',

  fields: {
    products: {
      type: ProductsResponseType,

      args: {
        search: { type: GraphQLString },
        category: { type: GraphQLString },
        page: { type: GraphQLInt },
        limit: { type: GraphQLInt }
      },

      resolve: (parent, args, context) => {
        return context.resolvers.productResolver.getProducts(
          args,
          context
        )
      }
    },
  }
})

// Export GraphQL Schema
const schema = new GraphQLSchema({
  query: RootQuery
})

module.exports = schema