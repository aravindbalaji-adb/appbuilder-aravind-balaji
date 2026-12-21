'use strict'

function corsHeaders(params = {}) {

  const requestHeaders = params.__ow_headers || {}

  const origin =
    requestHeaders.origin ||
    requestHeaders.Origin ||
    ''

  const allowedOrigins = String(params.ALLOWED_ORIGINS || '')
    .split(',')
    .map(value => value.trim())
    .filter(Boolean)

  const isAllowed = allowedOrigins.includes(origin)
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
    'Vary': 'Origin'
  }

  if (isAllowed) {
    headers['Access-Control-Allow-Origin'] = origin
    headers['Access-Control-Allow-Methods'] =
      'GET, POST, PUT, PATCH, DELETE, OPTIONS'
    headers['Access-Control-Allow-Headers'] =
      'Content-Type, Authorization, X-Ow-Extra-Logging'
    headers['Access-Control-Max-Age'] = '86400'
  }

  return headers
}

function handlePreflight(params, headers) {
  const method = String(
    params.__ow_method || ''
  ).toUpperCase()

  if (method === 'OPTIONS') {
    return {
      statusCode: 204,
      headers,
      body: ''
    }
  }

  return null
}
module.exports = { corsHeaders ,handlePreflight}
