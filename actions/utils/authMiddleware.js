'use strict'

const { Core } = require('@adobe/aio-sdk')
const { verifyToken } = require('./jwt')
const { errorResponse } = require('./utils')
const { corsHeaders } = require('./http')

function authMiddleware(handler) {
    return async function (params) {
        const authorization =
            params.__ow_headers?.authorization ||
            params.__ow_headers?.Authorization

        const headers = corsHeaders(params)
        if (params.__ow_method?.toUpperCase() === 'OPTIONS') {
            return {
                statusCode: 204,
                headers
            }
        }
        const logger = Core.Logger('auth-middleware', {
            level: params.LOG_LEVEL || 'info'
        })

        if (!authorization || !/^Bearer\s+\S+$/i.test(authorization)) {
            return errorResponse(401, 'Authorization token required', logger, { headers })
        }

        const token = authorization.replace(/^Bearer\s+/i, '').trim()

        try {
            const decoded = verifyToken(token, {
                secret: params.JWT_SECRET
            })

            logger.info('JWT token verified successfully')

            return await handler(params, decoded, logger)

        } catch (error) {
            logger.error(`Authentication failed: ${error.message}`)

            if (
                error.name === 'TokenExpiredError' ||
                error.name === 'JsonWebTokenError' ||
                error.name === 'NotBeforeError'
            ) {
                return errorResponse(401, 'Invalid or expired token', logger, { headers })
            }

            return errorResponse(500, 'Internal server error', logger, { headers })
        }
    }
}

module.exports = { authMiddleware }