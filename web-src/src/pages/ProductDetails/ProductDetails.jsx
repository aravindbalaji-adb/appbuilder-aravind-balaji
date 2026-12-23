import React, { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { getProductDetails } from "../../helpers/services/productDetailsApi";
import Button from "../../components/Button";
import AuthFallback from "../../components/AuthFallback/AuthFallback";
import ProductDetailsSkeleton from "../../components/Skeleton/ProductDetailsSkeleton";

import "./ProductDetails.css";

function normalizeImageUrl(url) {
  return typeof url === "string" ? url.trim().replace(/^\[/, "") : "";
}

function formatPrice(value, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

export default function ProductDetails() {
  const { category, slug } = useParams();

  const [product, setProduct] = useState(null);
  const [activeImage, setActiveImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);

  const galleryCloseRef = useRef(null);
  const galleryTriggerRef = useRef(null);
  const VISIBLE_THUMBNAILS = 5;

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      setLoading(true);
      setError(null);
      setProduct(null);
      setActiveImage("");

      try {
        // Product documents use category: "mobile".
        // Route uses /products/mobiles/:slug.
        const categoryValue = category === "mobiles" ? "mobile" : category;

        const result = await getProductDetails(categoryValue, slug);

        if (active) {
          setProduct(result);
          setActiveImage(normalizeImageUrl(result?.image));
        }
      } catch (err) {
        if (active) {
          setError(err);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProduct();

    return () => {
      active = false;
    };
  }, [category, slug]);

  if (loading) {
    return <ProductDetailsSkeleton />;
  }

  if (!product) {
    return (
      <main className="pdp-page">
        <h1>Product not found</h1>
        <Link to="/products">Browse products</Link>
      </main>
    );
  }

  const gallery = [
    product.image,
    ...(Array.isArray(product.gallery) ? product.gallery : []),
  ]
    .map(normalizeImageUrl)
    .filter(Boolean);

  const uniqueImages = [...new Set(gallery)];
  const visibleImages = uniqueImages.slice(0, VISIBLE_THUMBNAILS);

  const remainingCount = Math.max(uniqueImages.length - VISIBLE_THUMBNAILS, 0);

  const openGallery = (index = 0) => {
    setGalleryIndex(index);
    setIsGalleryOpen(true);
  };

  const closeGallery = () => {
    setIsGalleryOpen(false);
  };

  const showPreviousImage = () => {
    setGalleryIndex(
      (index) => (index - 1 + uniqueImages.length) % uniqueImages.length,
    );
  };

  const showNextImage = () => {
    setGalleryIndex((index) => (index + 1) % uniqueImages.length);
  };
  const price = Number(product.price) || 0;
  const offerPrice = Number(product.offerPrice);

  const hasOffer =
    Number.isFinite(offerPrice) && offerPrice > 0 && offerPrice < price;

  const sellingPrice = hasOffer ? offerPrice : price;

  const discount = hasOffer
    ? Math.round(((price - offerPrice) / price) * 100)
    : 0;

  return (
    <main className="pdp-page">
      <nav className="pdp-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">›</span>
        <Link to={`/category/${category}`}>{category}</Link>
        <span aria-hidden="true">›</span>
        <span aria-current="page">{product.name}</span>
      </nav>

      <div className="pdp-product-layout">
        {/* Product gallery */}
        <section className="pdp-gallery" aria-label="Product images">
          <div className="pdp-gallery-thumbnails">
            {visibleImages.map((image, index) => (
              <button
                key={image}
                type="button"
                className={`pdp-thumbnail ${
                  activeImage === image ? "is-active" : ""
                }`}
                onClick={() => setActiveImage(image)}
                aria-label={`View product image ${index + 1}`}
                aria-pressed={activeImage === image}
              >
                <img src={image} alt="" loading="lazy" />
              </button>
            ))}

            {remainingCount > 0 && (
              <button
                ref={galleryTriggerRef}
                type="button"
                className="pdp-thumbnail pdp-thumbnail-more"
                onClick={() => openGallery(VISIBLE_THUMBNAILS)}
                aria-label={`View ${remainingCount} more product images`}
                aria-haspopup="dialog"
              >
                +{remainingCount}
              </button>
            )}
          </div>

          <div className="pdp-main-image">
            {activeImage ? (
              <img src={activeImage} alt={product.name} />
            ) : (
              <span>Image unavailable</span>
            )}
          </div>
        </section>

        {/* Product information */}
        <section className="pdp-product-info">
          <p className="pdp-brand">{product.brand}</p>

          <h1 className="pdp-product-title">{product.name}</h1>

          <p className="pdp-subtitle">{product.subtitle}</p>

          {Number(product.rating) > 0 && (
            <div className="pdp-rating">
              <span aria-hidden="true">★</span>
              <strong>{Number(product.rating).toFixed(1)}</strong>
              <span>({product.reviews || 0} reviews)</span>
            </div>
          )}

          <div className="pdp-pricing">
            <strong className="pdp-selling-price">
              {formatPrice(sellingPrice, product.currency || "INR")}
            </strong>

            {hasOffer && (
              <>
                <del className="pdp-original-price">
                  {formatPrice(price, product.currency || "INR")}
                </del>

                <span className="pdp-discount">{discount}% OFF</span>
              </>
            )}
          </div>

          <div className="pdp-actions">
            <Button type="button" variant="secondary" disabled>
              Add to Cart
            </Button>

            <Button type="button" variant="primary" disabled>
              Buy Now
            </Button>
          </div>

          <p className="pdp-action-note">
            Purchase options will be available soon.
          </p>
        </section>
      </div>

      {/* Product description */}
      {product.description && (
        <section className="pdp-description">
          <h2>Product overview</h2>
          <p>{product.description}</p>
        </section>
      )}

      {/* Specifications */}
      {product.specifications?.length > 0 && (
        <section className="pdp-specifications">
          <h2>Specifications</h2>

          <div className="pdp-specifications-scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">Specification</th>
                  <th scope="col">Details</th>
                </tr>
              </thead>

              <tbody>
                {product.specifications.map((spec, index) => (
                  <tr key={`${spec.name}-${index}`}>
                    <th scope="row">{spec.name}</th>
                    <td>{spec.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {isGalleryOpen && (
        <div
          className="pdp-gallery-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeGallery();
            }
          }}
        >
          <div
            className="pdp-gallery-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={`${product.name} image gallery`}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                closeGallery();
              }

              if (event.key === "ArrowLeft") {
                event.preventDefault();
                showPreviousImage();
              }

              if (event.key === "ArrowRight") {
                event.preventDefault();
                showNextImage();
              }

              if (event.key === "Tab") {
                const focusable = Array.from(
                  event.currentTarget.querySelectorAll("button:not(:disabled)"),
                );

                if (!focusable.length) return;

                const first = focusable[0];
                const last = focusable[focusable.length - 1];

                if (event.shiftKey && document.activeElement === first) {
                  event.preventDefault();
                  last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                  event.preventDefault();
                  first.focus();
                }
              }
            }}
          >
            <div className="pdp-gallery-dialog-header">
              <h2>{product.name}</h2>

              <button
                ref={galleryCloseRef}
                type="button"
                className="pdp-gallery-close"
                onClick={closeGallery}
                aria-label="Close gallery"
              >
                ×
              </button>
            </div>

            <div className="pdp-gallery-dialog-image">
              <button
                type="button"
                className="pdp-gallery-nav"
                onClick={showPreviousImage}
                aria-label="Previous image"
                disabled={uniqueImages.length <= 1}
              >
                ‹
              </button>

              <img
                src={uniqueImages[galleryIndex]}
                alt={`${product.name}, image ${galleryIndex + 1}`}
              />

              <button
                type="button"
                className="pdp-gallery-nav"
                onClick={showNextImage}
                aria-label="Next image"
                disabled={uniqueImages.length <= 1}
              >
                ›
              </button>
            </div>

            <p className="pdp-gallery-counter" aria-live="polite">
              {galleryIndex + 1} of {uniqueImages.length}
            </p>

            <div className="pdp-gallery-dialog-thumbnails">
              {uniqueImages.map((image, index) => (
                <button
                  key={image}
                  type="button"
                  className={`pdp-thumbnail ${
                    galleryIndex === index ? "is-active" : ""
                  }`}
                  onClick={() => setGalleryIndex(index)}
                  aria-label={`View image ${index + 1}`}
                  aria-pressed={galleryIndex === index}
                >
                  <img src={image} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
