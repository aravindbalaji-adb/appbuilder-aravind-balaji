'use strict'

const { generateAccessToken } = require('@adobe/aio-sdk').Core.AuthClient
const libDb = require('@adobe/aio-lib-db')

module.exports = async function connectDB(params) {
  let client

  try {
    const clientId = params.CLIENT_ID
    const clientSecret = params.CLIENT_SECRET
    const orgId = params.ORG_ID

    // Convert scopes string to array
    const scopes = JSON.parse(params.SCOPES)

    if (!clientId || !clientSecret || !orgId) {
      throw new Error('Missing required Adobe IMS credentials')
    }

    if (!scopes.length) {
      throw new Error('Missing Adobe IMS scopes')
    }

    const token = await generateAccessToken({
      clientId,
      clientSecret,
      orgId,
      scopes
    })

    const db = await libDb.init({
      token: token.access_token,
      region: params.DB_REGION
    })

    client = await db.connect()

    return client

  } catch (error) {
    if (client) {
      await client.close().catch(closeError => {
        console.error('Database close failed:', closeError.message)
      })
    }

    console.error('Database connection failed:', error.message)

    throw error
  }
}