import React from 'react'

const THUMBNAIL_COUNT = 5
const SPECIFICATION_COUNT = 6

function ProductDetailsSkeleton () {
  return (
    <main
      className='pdp-page pdp-skeleton'
      aria-busy='true'
      aria-label='Loading product details'
    >
      {/* Breadcrumb */}
      <div className='pdp-breadcrumb' aria-hidden='true'>
        <span className='pdp-skeleton-line pdp-skeleton-breadcrumb' />
        <span className='pdp-skeleton-line pdp-skeleton-breadcrumb' />
        <span className='pdp-skeleton-line pdp-skeleton-breadcrumb-wide' />
      </div>

      {/* Main layout */}
      <div className='pdp-product-layout'>

        {/* Gallery */}
        <div className='pdp-gallery' aria-hidden='true'>
          <div className='pdp-gallery-thumbnails'>
            {Array.from(
              { length: THUMBNAIL_COUNT },
              (_, index) => (
                <span
                  key={index}
                  className='pdp-thumbnail pdp-skeleton-thumbnail'
                />
              )
            )}
          </div>

          <div className='pdp-main-image'>
            <span className='pdp-skeleton-main-image' />
          </div>
        </div>

        {/* Product information */}
        <div className='pdp-product-info' aria-hidden='true'>
          <span className='pdp-skeleton-line pdp-skeleton-brand' />

          <span className='pdp-skeleton-line pdp-skeleton-title' />

          <span className='pdp-skeleton-line pdp-skeleton-subtitle' />
          <span className='pdp-skeleton-line pdp-skeleton-subtitle-short' />

          <span className='pdp-skeleton-line pdp-skeleton-rating' />

          <div className='pdp-pricing'>
            <span className='pdp-skeleton-line pdp-skeleton-price' />
            <span className='pdp-skeleton-line pdp-skeleton-old-price' />
            <span className='pdp-skeleton-line pdp-skeleton-discount' />
          </div>

          <div className='pdp-actions'>
            <span className='pdp-skeleton-button' />
            <span className='pdp-skeleton-button' />
          </div>
        </div>
      </div>

      {/* Product overview */}
      <section className='pdp-description' aria-hidden='true'>
        <span className='pdp-skeleton-line pdp-skeleton-section-title' />

        <span className='pdp-skeleton-line pdp-skeleton-description-line' />
        <span className='pdp-skeleton-line pdp-skeleton-description-line' />
        <span className='pdp-skeleton-line pdp-skeleton-description-short' />
      </section>

      {/* Specifications */}
      <section className='pdp-specifications' aria-hidden='true'>
        <span className='pdp-skeleton-line pdp-skeleton-section-title' />

        <div className='pdp-specifications-scroll'>
          <div className='pdp-skeleton-specifications'>
            {Array.from(
              { length: SPECIFICATION_COUNT },
              (_, index) => (
                <div
                  className='pdp-skeleton-spec-row'
                  key={index}
                >
                  <span className='pdp-skeleton-line pdp-skeleton-spec-name' />
                  <span className='pdp-skeleton-line pdp-skeleton-spec-value' />
                </div>
              )
            )}
          </div>
        </div>
      </section>

      <span className='sr-only' role='status'>
        Loading product details...
      </span>
    </main>
  )
}

export default ProductDetailsSkeleton