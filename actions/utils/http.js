'use strict'

function corsHeaders(params = {}) {
  const origin = params.__ow_headers?.origin

  const allowedOrigins = String(params.ALLOWED_ORIGINS || '')
    .split(',')
    .map(value => value.trim())
    .filter(Boolean)

  return {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': allowedOrigins.includes(origin)
      ? origin
      : 'null',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Ow-Extra-Logging', 'Access-Control-Max-Age': '86400',
    Vary: 'Origin'
  }
}

module.exports = { corsHeaders }