import React, { useState } from 'react'
import { Link } from 'react-router-dom'

import './ProductCard.css'

function ProductCard({ product }) {
  const [imageFailed, setImageFailed] = useState(false)

  const price = Number(product.price) || 0
  const offerPrice = Number(product.offerPrice)

  const hasOffer =
    Number.isFinite(offerPrice) &&
    offerPrice > 0 &&
    offerPrice < price

  const sellingPrice = hasOffer ? offerPrice : price

  const discount = hasOffer
    ? Math.round(((price - offerPrice) / price) * 100)
    : 0

  const currency = product.currency || 'INR'

  const formatPrice = (value) => {
    try {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency,
        maximumFractionDigits: 0
      }).format(value)
    } catch {
      return value.toLocaleString('en-IN')
    }
  }

  const productPath = product.path ||
    `/product/${encodeURIComponent(product.slug || product.productId)}`

  return (
    <article className='product-card'>
      <Link
        to={productPath}
        className='product-card-link'
        aria-label={`View ${product.name}`}
      >
        <div className='product-card-image-wrap'>
          {product.image && !imageFailed ? (
            <img
              src={product.image}
              alt={product.name}
              className='product-card-image'
              loading='lazy'
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div className='product-card-image-placeholder'>
              Image unavailable
            </div>
          )}
        </div>

        <div className='product-card-content'>
          {Number(product.rating) > 0 && (
            <div className='product-card-rating'>
              <span aria-hidden='true'>★</span>
              <span>{Number(product.rating).toFixed(1)}</span>
              <span className='product-card-reviews'>
                ({product.reviews || 0})
              </span>
            </div>
          )}

          <p className='product-card-brand'>
            {product.brand}
          </p>

          <h3 className='product-card-name'>
            {product.name}
          </h3>

          {product.subtitle && (
            <p className='product-card-description'>
              {product.subtitle}
            </p>
          )}

          <div className='product-card-pricing'>
            <strong className='product-card-price'>
              {formatPrice(sellingPrice)}
            </strong>

            {hasOffer && (
              <>
                <del className='product-card-original-price'>
                  {formatPrice(price)}
                </del>

                <span className='product-card-discount'>
                  {discount}% OFF
                </span>
              </>
            )}
          </div>
        </div>
      </Link>
    </article>
  )
}

export default ProductCard