'use strict'

const { Core } = require('@adobe/aio-sdk')
const { ApolloServer } = require('@apollo/server')

const {
  parse,
  getOperationAST
} = require('graphql')

const { typeDefs, resolvers } = require('./schema')
const { authMiddleware } = require('../utils/authMiddleware')

const {
  successResponseGraphQL,
  errorResponseGraphQL
} = require('../utils/utils')

const {
  corsHeaders,
  handlePreflight
} = require('../utils/http')

const productResolver = require('./resolvers/productResolver')
const categoryResolver = require('./resolvers/categoryResolver')
const productDetailsResolver = require('./resolvers/productDetailsResolver')
const profileResolver = require('./resolvers/profileResolver')
const registerResolver = require('./resolvers/registerResolver')
const loginResolver = require('./resolvers/loginResolver')

// Add loginResolver here when login is migrated to GraphQL.

// ========================================
// PUBLIC MUTATIONS
// ========================================

const PUBLIC_MUTATIONS = new Set([
  'registerUser',
  'loginUser'
])

// ========================================
// APOLLO SERVER
// ========================================

const server = new ApolloServer({
  typeDefs,
  resolvers
})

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

// ========================================
// PARSE GRAPHQL REQUEST
// ========================================

function getGraphQLRequest(params = {}) {
  let body = {}

  if (params.__ow_body) {
    body = typeof params.__ow_body === 'string'
      ? JSON.parse(params.__ow_body)
      : params.__ow_body
  }

  if (!body || Array.isArray(body) || typeof body !== 'object') {
    throw new SyntaxError('Invalid GraphQL request body')
  }

  return {
    query: params.query || body.query,
    variables: params.variables || body.variables || {},
    operationName: params.operationName || body.operationName
  }
}

// ========================================
// CHECK PUBLIC GRAPHQL OPERATION
// ========================================

function isPublicOperation(request) {
  const { query, operationName } = request

  if (typeof query !== 'string' || !query.trim()) {
    return false
  }

  try {
    const document = parse(query)

    // Only one operation per unauthenticated request.
    // Reject fragments and additional operation definitions.
    if (
      document.definitions.length !== 1 ||
      document.definitions[0].kind !== 'OperationDefinition'
    ) {
      return false
    }

    const operation = getOperationAST(
      document,
      operationName
    )

    if (!operation || operation.operation !== 'mutation') {
      return false
    }

    const selections = operation.selectionSet.selections

    // Only one top-level mutation is allowed.
    if (selections.length !== 1) {
      return false
    }

    const field = selections[0]

    if (field.kind !== 'Field') {
      return false
    }

    // Do not allow directives to change execution behavior.
    if (
      operation.directives?.length ||
      field.directives?.length
    ) {
      return false
    }

    return PUBLIC_MUTATIONS.has(field.name.value)

  } catch {
    return false
  }
}

// ========================================
// GRAPHQL EXECUTION
// ========================================

async function graphql(params = {}, user = null) {
  const logger = Core.Logger('graphql', {
    level: params.LOG_LEVEL || 'info'
  })

  const headers = {
    ...corsHeaders(params),
    'Content-Type': 'application/json'
  }

  try {
    const method = String(
      params.__ow_method || 'POST'
    ).toUpperCase()

    const preflightResponse = handlePreflight(
      params,
      headers
    )

    if (preflightResponse) {
      return preflightResponse
    }

    if (!['GET', 'POST'].includes(method)) {
      return errorResponseGraphQL(
        405,
        'Method not allowed',
        logger,
        { headers }
      )
    }

    const {
      query,
      variables,
      operationName
    } = getGraphQLRequest(params)

    if (!query) {
      return errorResponseGraphQL(
        400,
        'GraphQL query is required',
        logger,
        { headers }
      )
    }

    logger.info('Starting Apollo GraphQL execution')

    await ensureServerStarted()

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
          user,
          resolvers: {
            productResolver,
            categoryResolver,
            productDetailsResolver,
            profileResolver,
            registerResolver,
            loginResolver
          }
        }
      }
    )

    if (response.body.kind !== 'single') {
      throw new Error('Unexpected Apollo response type')
    }

    const result = response.body.singleResult

    if (result.errors?.length) {
      logger.error(
        `GraphQL errors: ${JSON.stringify(result.errors)}`
      )
    }

    logger.info('GraphQL execution completed')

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

// ========================================
// JWT AUTHENTICATION
// ========================================

const authenticatedGraphql = authMiddleware(graphql)

// ========================================
// ADOBE APP BUILDER ENTRY POINT
// ========================================

exports.main = async function main(params = {}) {
  const method = String(
    params.__ow_method || 'POST'
  ).toUpperCase()

  // CORS preflight
  if (method === 'OPTIONS') {
    return graphql(params)
  }

  // Public mutations are POST-only.
  if (method === 'POST') {
    try {
      const request = getGraphQLRequest(params)

      if (isPublicOperation(request)) {
        return graphql(params)
      }
    } catch {
      // Malformed requests are not granted public access.
    }
  }

  // Everything else requires JWT authentication.
  return authenticatedGraphql(params)
}