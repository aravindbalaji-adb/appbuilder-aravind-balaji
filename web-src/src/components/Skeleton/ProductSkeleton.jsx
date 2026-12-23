import React from "react";

export default function ProductSkeleton({ count = 10 }) {
  return (
    <div
      className="plp-products-grid"
      role="status"
      aria-label="Loading products"
    >
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="plp-skeleton-card"
          aria-hidden="true"
        >
          <div className="plp-skeleton-image" />

          <div className="plp-skeleton-content">
            <span className="plp-skeleton-line" />

            <span
              className="plp-skeleton-line plp-skeleton-short"
            />

            <span
              className="plp-skeleton-line plp-skeleton-price"
            />
          </div>
        </div>
      ))}
    </div>
  );
}