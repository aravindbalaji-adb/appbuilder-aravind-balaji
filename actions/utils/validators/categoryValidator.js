function validateCategories(categories) {
    const errors = []

    if (!Array.isArray(categories) || !categories.length) {
        return ['categories must be a non-empty array']
    }

    const ids = new Set()
    const slugs = new Set()

    categories.forEach((category, index) => {
        if (!category || typeof category !== 'object' || Array.isArray(category)) {
            errors.push(`categories[${index}] must be an object`)
            return
        }

        for (const field of ['id', 'name', 'slug']) {
            if (typeof category[field] !== 'string' || !category[field].trim()) {
                errors.push(`categories[${index}].${field} is required`)
            }
        }

        const id = category.id?.trim()
        const slug = category.slug?.trim()

        if (typeof id === 'string' && id) {
            if (ids.has(id)) errors.push(`Duplicate category id: ${id}`)
            ids.add(id)
        }

        if (typeof slug === 'string' && slug) {
            if (slugs.has(slug)) errors.push(`Duplicate category slug: ${slug}`)
            slugs.add(slug)
        }

        const order = category.sortOrder ?? category['sort-order']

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