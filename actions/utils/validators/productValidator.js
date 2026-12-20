'use strict'

function validateProducts(products) {
    const errors = []

    if (!Array.isArray(products) || products.length === 0) {
        return ['products must be a non-empty array']
    }

    const productIds = new Set()
    const slugs = new Set()

    products.forEach((product, index) => {
        if (
            !product ||
            typeof product !== 'object' ||
            Array.isArray(product)
        ) {
            errors.push(`products[${index}] must be an object`)
            return
        }

        const requiredFields = [
            'productId',
            'categoryId',
            'name',
            'slug',
            'title',
            'path',
            'category',
            'brand',
            'currency',
            'defaultVariantId'
        ]

        for (const field of requiredFields) {
            if (
                typeof product[field] !== 'string' ||
                !product[field].trim()
            ) {
                errors.push(`products[${index}].${field} is required`)
            }
        }

        const productId = typeof product.productId === 'string'
            ? product.productId.trim()
            : ''

        const slug = typeof product.slug === 'string'
            ? product.slug.trim()
            : ''

        if (productId) {
            if (productIds.has(productId)) {
                errors.push(`Duplicate productId: ${productId}`)
            }
            productIds.add(productId)
        }

        if (slug) {
            if (slugs.has(slug)) {
                errors.push(`Duplicate product slug: ${slug}`)
            }
            slugs.add(slug)
        }

        const numericFields = [
            'price',
            'offerPrice',
            'offerPercentage',
            'rating',
            'reviews'
        ]

        for (const field of numericFields) {
            const value = product[field]

            if (value === undefined || value === null || value === '') {
                if (field === 'price' || field === 'offerPrice') {
                    errors.push(`products[${index}].${field} is required`)
                }
                continue
            }

            if (
                typeof value !== 'number' ||
                !Number.isFinite(value) ||
                value < 0
            ) {
                errors.push(`products[${index}].${field} is invalid`)
            }
        }

        if (
            typeof product.price === 'number' &&
            typeof product.offerPrice === 'number' &&
            product.offerPrice > product.price
        ) {
            errors.push(
                `products[${index}].offerPrice cannot exceed price`
            )
        }

        if (
            typeof product.rating === 'number' &&
            product.rating > 5
        ) {
            errors.push(`products[${index}].rating must be between 0 and 5`)
        }

        if (
            typeof product.offerPercentage === 'number' &&
            product.offerPercentage > 100
        ) {
            errors.push(
                `products[${index}].offerPercentage must be between 0 and 100`
            )
        }

        if (
            product.reviews !== undefined &&
            !Number.isInteger(product.reviews)
        ) {
            errors.push(`products[${index}].reviews must be an integer`)
        }

        // Gallery array validation
        if (product.gallery !== undefined) {
            if (
                !Array.isArray(product.gallery) ||
                product.gallery.some(
                    image =>
                        typeof image !== 'string' ||
                        !image.trim() ||
                        !/^https?:\/\/\S+$/.test(image)
                )
            ) {
                errors.push(
                    `products[${index}].gallery must be an array of image URLs`
                )
            }
        }

        // Specifications array validation
        if (product.specifications !== undefined) {
            if (!Array.isArray(product.specifications)) {
                errors.push(
                    `products[${index}].specifications must be an array`
                )
            } else {
                product.specifications.forEach((spec, specIndex) => {
                    if (
                        !spec ||
                        typeof spec !== 'object' ||
                        Array.isArray(spec) ||
                        typeof spec.name !== 'string' ||
                        !spec.name.trim() ||
                        typeof spec.value !== 'string' ||
                        !spec.value.trim()
                    ) {
                        errors.push(
                            `products[${index}].specifications[${specIndex}] is invalid`
                        )
                    }
                })
            }
        }
    })

    return errors
}

module.exports = { validateProducts }