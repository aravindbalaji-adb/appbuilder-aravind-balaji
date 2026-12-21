'use strict'

const { Core } = require('@adobe/aio-sdk')
const { ApolloServer } = require('@apollo/server')

const { typeDefs, resolvers } = require('./schema')
const { authMiddleware } = require('../utils/authMiddleware')

const {
  successResponseGraphQL,
  errorResponseGraphQL
} = require('../utils/utils')

const { corsHeaders } = require('../utils/http')

const productResolver = require('./resolvers/productResolver')
const categoryResolver = require('./resolvers/categoryResolver')
const productDetailsResolver = require('./resolvers/productDetailsResolver')

// Create Apollo Server
const server = new ApolloServer({
  typeDefs,
  resolvers
})

// Start Apollo Server only once
let serverStarted

async function ensureServerStarted() {
  if (!serverStarted) {
    serverStarted = server.start().catch(error => {
      serverStarted = null
      throw error
    })
  }

  await serverStarted
}

// Main Adobe App Builder Action
async function graphql(params = {}) {
  console.log('GraphQL action started')

  const logger = Core.Logger('graphql', {
    level: params.LOG_LEVEL || 'info'
  })

  const headers = {
    ...corsHeaders(params),
    'Content-Type': 'application/json'
  }

  try {
    const method = (params.__ow_method || 'POST').toUpperCase()

    // CORS preflight
    if (method === 'OPTIONS') {
      return {
        statusCode: 204,
        headers,
        body: ''
      }
    }

    // Validate HTTP method
    if (!['GET', 'POST'].includes(method)) {
      return errorResponseGraphQL(
        405,
        'Method not allowed',
        logger,
        { headers }
      )
    }

    // Parse request body
    let body = {}

    if (params.__ow_body) {
      body = typeof params.__ow_body === 'string'
        ? JSON.parse(params.__ow_body)
        : params.__ow_body
    }

    // Extract GraphQL request
    const query = params.query || body.query

    const variables = params.variables || body.variables || {}

    const operationName =
      params.operationName || body.operationName

    if (!query) {
      return errorResponseGraphQL(
        400,
        'GraphQL query is required',
        logger,
        { headers }
      )
    }

    logger.info('Starting Apollo GraphQL execution')

    // Start Apollo Server
    await ensureServerStarted()

    // Execute GraphQL query
    const response = await server.executeOperation(
      {
        query,
        variables,
        operationName
      },
      {
        contextValue: {
          params,
          logger,
          resolvers: {
            productResolver,
            categoryResolver,
            productDetailsResolver
          }
        }
      }
    )

    // Validate Apollo response
    if (response.body.kind !== 'single') {
      throw new Error('Unexpected Apollo response type')
    }

    const result = response.body.singleResult

    // Log GraphQL errors
    if (result.errors?.length) {
      logger.error(
        `GraphQL errors: ${JSON.stringify(result.errors)}`
      )
    }

    logger.info('GraphQL execution completed')

    // Return HTTP response
    return successResponseGraphQL(
      response.http?.status || 200,
      result,
      headers
    )

  } catch (error) {
    logger.error(
      `Apollo GraphQL failed: ${error.stack || error.message}`
    )

    return errorResponseGraphQL(
      error instanceof SyntaxError ? 400 : 500,
      error instanceof SyntaxError
        ? 'Invalid JSON request body'
        : 'Internal server error',
      logger,
      { headers }
    )
  }
}

exports.main = graphql