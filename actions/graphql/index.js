'use strict'

const { Core } = require('@adobe/aio-sdk')
const { ApolloServer } = require('@apollo/server')

const { typeDefs, resolvers } = require('./schema')

const {
  successResponse,
  errorResponse
} = require('../utils/utils')

const { corsHeaders } = require('../utils/http')

// Create Apollo Server
const server = new ApolloServer({
  typeDefs,
  resolvers
})

// Start Apollo Server only once per runtime instance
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
async function main(params) {
  const logger = Core.Logger('graphql', {
    level: params.LOG_LEVEL || 'info'
  })

  const headers = corsHeaders(params)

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

    if (!['GET', 'POST'].includes(method)) {
      return errorResponse(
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
      return errorResponse(
        400,
        'GraphQL query is required',
        logger,
        { headers }
      )
    }

    logger.info('Starting Apollo GraphQL execution')

    // Ensure Apollo Server is started
    await ensureServerStarted()

    // Execute GraphQL operation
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
            productResolver: require('./resolvers/productResolver')
          }
        }
      }
    )

    // Extract Apollo response
    if (response.body.kind !== 'single') {
      throw new Error('Unexpected Apollo response type')
    }

    const result = response.body.singleResult

    if (result.errors) {
      logger.error(
        `GraphQL errors: ${JSON.stringify(result.errors)}`
      )
    }

    return successResponse(
      200,
      result,
      headers
    )

  } catch (error) {
    logger.error(
      `Apollo GraphQL failed: ${error.stack || error.message}`
    )

    return errorResponse(
      500,
      'Internal server error',
      logger,
      { headers }
    )
  }
}

exports.main = main