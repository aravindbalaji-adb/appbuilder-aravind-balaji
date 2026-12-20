'use strict'

const productSchema = {
    productId: { type: 'string', required: true, unique: true },
    categoryId: { type: 'string', required: true },

    name: { type: 'string', required: true, min: 2, max: 150 },
    slug: { type: 'string', required: true, unique: true },
    title: { type: 'string', required: true, max: 250 },
    description: { type: 'string', required: false, max: 1000 },
    subtitle: { type: 'string', required: false, max: 500 },

    path: { type: 'string', required: true },
    image: { type: 'string', required: false },

    category: { type: 'string', required: true },
    subCategory: { type: 'string', required: false },
    brand: { type: 'string', required: true },

    currency: { type: 'string', required: true },

    rating: { type: 'number', required: false, min: 0, max: 5 },
    reviews: { type: 'number', required: false, min: 0 },

    defaultVariantId: { type: 'string', required: true },

    price: { type: 'number', required: true, min: 0 },
    offerPrice: { type: 'number', required: true, min: 0 },
    offerPercentage: { type: 'number', required: false, min: 0, max: 100 },

    gallery: { type: 'array', required: false },

    specifications: { type: 'array', required: false },

    createdAt: { type: 'string', required: true },
    updatedAt: { type: 'string', required: true }
}

module.exports = { productSchema }