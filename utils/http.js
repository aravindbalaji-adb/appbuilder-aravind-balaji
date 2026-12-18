'use strict'
const { errorResponse, successResponse } = require('./utils')
// Allows only origins listed in ALLOWED_ORIGINS (comma-separated). No wildcard fallback.
function corsHeaders(params) {
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin'
  }
  const origin = params.__ow_headers && params.__ow_headers.origin
  const allowed = String(params.ALLOWED_ORIGINS || '').split(',').map(o => o.trim()).filter(Boolean)
  if (origin && allowed.includes(origin)) headers['Access-Control-Allow-Origin'] = origin
  return headers
}


// Returns an early response for OPTIONS/non-POST, otherwise null.
function guardMethod(params) {
  const method = String(params.__ow_method || 'post').toLowerCase()
  if (method === 'options') {
    return successResponse(204, '')
  }
  if (method !== 'post') {
    return errorResponse(405, 'Method not allowed', logger)
  }
  return null
}

module.exports = { guardMethod, corsHeaders }
