import React from 'react'

const ITEMS = Array.from({ length: 10 }, (_, index) => index)

function ProductSkeleton() {
  return (
    <div
      className='plp-products-grid'
      aria-hidden='true'
    >
      {ITEMS.map((item) => (
        <div className='plp-skeleton-card' key={item}>
          <div className='plp-skeleton-image' />

          <div className='plp-skeleton-content'>
            <span className='plp-skeleton-line plp-skeleton-short' />
            <span className='plp-skeleton-line' />
            <span className='plp-skeleton-line' />
            <span className='plp-skeleton-line plp-skeleton-price' />
          </div>
        </div>
      ))}
    </div>
  )
}

export default ProductSkeleton