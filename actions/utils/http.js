'use strict'

function corsHeaders() {
  return {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store'
  }
}

module.exports = { corsHeaders }