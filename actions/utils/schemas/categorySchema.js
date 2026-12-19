'use strict'

const categorySchema = {
    categoryId: { type: 'string', required: true, unique: true },
    name: { type: 'string', required: true, min: 2, max: 100 },
    slug: { type: 'string', required: true, unique: true },
    title: { type: 'string', required: true, max: 200 },
    description: { type: 'string', required: false, max: 500 },
    path: { type: 'string', required: true },
    imageUrl: { type: 'string', required: false },
    sortOrder: { type: 'number', required: true, min: 0 },
    createdAt: { type: 'string', required: true },
    updatedAt: { type: 'string', required: true }
}

module.exports = { categorySchema }