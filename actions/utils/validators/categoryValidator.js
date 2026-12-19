'use strict'

function validateCategories(categories) {
    const errors = []

    if (!Array.isArray(categories) || !categories.length) {
        return ['categories must be a non-empty array']
    }

    const categoryIds = new Set()
    const slugs = new Set()

    categories.forEach((category, index) => {
        if (!category || typeof category !== 'object' || Array.isArray(category)) {
            errors.push(`categories[${index}] must be an object`)
            return
        }

        for (const field of ['categoryId', 'name', 'slug']) {
            if (typeof category[field] !== 'string' || !category[field].trim()) {
                errors.push(`categories[${index}].${field} is required`)
            }
        }

        const categoryId = typeof category.categoryId === 'string'
            ? category.categoryId.trim()
            : ''

        const slug = typeof category.slug === 'string'
            ? category.slug.trim()
            : ''

        if (categoryId) {
            if (categoryIds.has(categoryId)) {
                errors.push(`Duplicate categoryId: ${categoryId}`)
            }
            categoryIds.add(categoryId)
        }

        if (slug) {
            if (slugs.has(slug)) {
                errors.push(`Duplicate category slug: ${slug}`)
            }
            slugs.add(slug)
        }

        const order = category.sortOrder

        if (
            order === undefined ||
            order === null ||
            order === '' ||
            !Number.isInteger(Number(order)) ||
            Number(order) < 0
        ) {
            errors.push(`categories[${index}].sortOrder is invalid`)
        }
    })

    return errors
}

module.exports = { validateCategories }