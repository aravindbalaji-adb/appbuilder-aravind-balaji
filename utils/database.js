'use strict'

const libDb = require('@adobe/aio-lib-db')
const config = require('../config/database')

// Obtains an IMS access token via OAuth server-to-server (client credentials).
async function getAccessToken (params) {
  const { CLIENT_ID, CLIENT_SECRET, SCOPES } = params
  // A token supplied by the caller (Authorization header or DB_TOKEN) takes precedence.
  const header = params.__ow_headers && params.__ow_headers.authorization
  const supplied = params.DB_TOKEN || (header && header.replace(/^Bearer\s+/i, ''))
  if (supplied) return supplied
  if (!CLIENT_ID || !CLIENT_SECRET) throw new Error('CLIENT_ID and CLIENT_SECRET are not configured')
  const res = await fetch(config.imsTokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      grant_type: 'client_credentials',
      scope: SCOPES || 'openid,AdobeID,adobeio_api'
    })
  })
  if (!res.ok) throw new Error(`IMS token request failed with status ${res.status}`)
  return (await res.json()).access_token
}

// Opens a DB connection and returns { users, close }. Always call close() in a finally block.
async function connect (params) {
  const token = await getAccessToken(params)
  const db = await libDb.init({ token, region: params.DB_REGION || config.region })
  const client = await db.connect()
  const users = client.collection(config.collectionName)
  // Idempotent; enforces unique emails at the database level.
  await users.createIndex({ email: 1 }, { unique: true })
  return { users, close: () => client.close() }
}

function isNotFoundError (error) {
  return Boolean(error) && (error.httpStatusCode === 404 || /not found/i.test(String(error.message)))
}

// The DB library throws on "no match"; normalize that to null.
async function findUserByEmail (users, email) {
  try {
    return (await users.findOne({ email })) || null
  } catch (error) {
    if (isNotFoundError(error)) return null
    throw error
  }
}

function isDuplicateKeyError (error) {
  const text = `${error && error.message}`.toLowerCase()
  return Boolean(error) && (error.code === 11000 || error.httpStatusCode === 409 || text.includes('duplicate') || text.includes('e11000'))
}

module.exports = { connect, findUserByEmail, isDuplicateKeyError }
