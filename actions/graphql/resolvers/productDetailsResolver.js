'use strict'

const { GraphQLError } = require('graphql')
const connectDB = require('../../utils/config')

const {
    getDocumentFromCollection
} = require('../../utils/db')
const { escapeRegex } = require('../../utils/validators/getProductValidator')

const COLLECTION = 'products'

async function getProductDetails(params = {}, context = {}) {
    let client

    try {
        const category = params.category?.trim().toLowerCase()
        const slug = params.slug?.trim().toLowerCase()

        if (!category || !slug) {
            throw new GraphQLError(
                'Category and slug are required',
                {
                    extensions: {
                        code: 'BAD_USER_INPUT'
                    }
                }
            )
        }

        // Build product path internally
        // const path = `${category}/${slug}`

        // Connect database
        client = await connectDB(context.params || {})

        // Retrieve product using category and slug
        const product = await getDocumentFromCollection(
            client,
            COLLECTION,
            {
                category: {
                    $regex: `^${escapeRegex(category)}$`,
                    $options: 'i'
                },
                slug: {
                    $regex: `^${escapeRegex(slug)}$`,
                    $options: 'i'
                }
            }
        )


        if (!product) {
            throw new GraphQLError(
                'Product not found',
                {
                    extensions: {
                        code: 'NOT_FOUND'
                    }
                }
            )
        }

        return product

    } catch (error) {
        if (context.logger) {
            context.logger.error(
                `Get product details failed: ${error.stack || error.message}`
            )
        }

        if (error instanceof GraphQLError) {
            throw error
        }

        throw new GraphQLError(
            'Unable to retrieve product details',
            {
                extensions: {
                    code: 'INTERNAL_SERVER_ERROR'
                }
            }
        )

    } finally {
        if (client) {
            try {
                await client.close()
            } catch (error) {
                context.logger?.error(
                    `Database close failed: ${error.message}`
                )
            }
        }
    }
}

module.exports = {
    getProductDetails
}