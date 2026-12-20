'use strict'

const { Core } = require('@adobe/aio-sdk')
const { graphql } = require('graphql')

const schema = require('./schema')

const productResolver = require('./resolvers/productResolver')

const { successResponse, errorResponse } = require('../utils/utils')
const { corsHeaders } = require('../utils/http')

// Main GraphQL Action
async function main(params) {
    const logger = Core.Logger('graphql', {
        level: params.LOG_LEVEL || 'info'
    })

    const headers = corsHeaders(params)

    try {
        const method = (params.__ow_method || 'POST').toUpperCase()

        // Handle CORS preflight
        if (method === 'OPTIONS') {
            return {
                statusCode: 204,
                headers,
                body: ''
            }
        }

        // Allow GET and POST
        if (!['GET', 'POST'].includes(method)) {
            return errorResponse(
                405,
                'Method not allowed',
                logger,
                { headers }
            )
        }

        let body = {}

        // Parse request body
        if (params.__ow_body) {
            body = typeof params.__ow_body === 'string'
                ? JSON.parse(params.__ow_body)
                : params.__ow_body
        }

        // Extract GraphQL query
        const query = params.query || body.query

        const variables = params.variables || body.variables || {}

        const operationName =
            params.operationName || body.operationName

        if (!query || typeof query !== 'string') {
            return errorResponse(
                400,
                'GraphQL query is required',
                logger,
                { headers }
            )
        }

        logger.info('Executing GraphQL request')

        // Execute GraphQL
        const result = await graphql({
            schema,
            source: query,
            variableValues: variables,
            operationName,
            contextValue: {
                params,
                logger,

                resolvers: {
                    productResolver,
                }
            }
        })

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
            `GraphQL execution failed: ${error.stack || error.message}`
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