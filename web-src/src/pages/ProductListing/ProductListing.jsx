import React, { useEffect, useMemo, useState } from "react";
import {
  Link,
  useParams,
  useSearchParams
} from "react-router-dom";

import { getProducts } from "../../helpers/services/productApi";

import ProductCard from "../../components/ProductCard/ProductCard";
import ProductSkeleton from "../../components/Skeleton/ProductSkeleton";

import "./ProductListing.css";

const PAGE_SIZE = 10;
const BRAND_SKELETON_COUNT = 7;

const PRICE_OPTIONS = [
  { label: "All prices", value: "" },
  { label: "Under ₹15,000", value: "0-15000" },
  { label: "₹15,000 - ₹30,000", value: "15000-30000" },
  { label: "₹30,000 - ₹50,000", value: "30000-50000" },
  { label: "Above ₹50,000", value: "50000-" }
];

const SORT_OPTIONS = [
  { label: "Recommended", value: "" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" }
];

function getPriceRange(value) {
  if (!value) {
    return {};
  }

  const [min, max] = value.split("-");

  return {
    minPrice: min === "" ? undefined : Number(min),
    maxPrice: max === "" ? undefined : Number(max)
  };
}

function getErrorStatus(error) {
  if (
    error?.status === 401 ||
    error?.statusCode === 401 ||
    error?.code === "UNAUTHENTICATED" ||
    /authentication token not found|please sign in to continue/i.test(
      error?.message || ""
    )
  ) {
    return 401;
  }

  return error?.status || error?.statusCode;
}

/* ========================================
   BRAND SKELETON
======================================== */

function BrandFilterSkeleton() {
  return (
    <div
      className="plp-brand-skeleton"
      aria-hidden="true"
    >
      {Array.from(
        { length: BRAND_SKELETON_COUNT },
        (_, index) => (
          <div
            className="plp-brand-skeleton-row"
            key={index}
          >
            <span className="plp-brand-skeleton-checkbox" />
            <span className="plp-brand-skeleton-name" />
            <span className="plp-brand-skeleton-count" />
          </div>
        )
      )}
    </div>
  );
}

/* ========================================
   PRODUCT LISTING
======================================== */

export default function ProductListing() {
  const { slug } = useParams();

  const [searchParams, setSearchParams] = useSearchParams();

  const [data, setData] = useState({
    products: [],
    pagination: null,
    brandFacets: []
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryKey, setRetryKey] = useState(0);

  /* ========================================
     FILTER ACCORDION STATE
  ======================================== */

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [brandOpen, setBrandOpen] = useState(true);
  const [priceOpen, setPriceOpen] = useState(true);

  /* ========================================
     URL FILTER VALUES
  ======================================== */

  const search = searchParams.get("search") || "";
  const price = searchParams.get("price") || "";
  const sort = searchParams.get("sort") || "";

  const selectedBrands = searchParams.getAll("brand");

  const brandsKey = [...new Set(selectedBrands)]
    .sort()
    .join("\u0000");

  const requestedPage = Number(
    searchParams.get("page") || 1
  );

  const page = Number.isSafeInteger(requestedPage)
    ? Math.max(1, requestedPage)
    : 1;

  /* ========================================
     CATEGORY NAME
  ======================================== */

  const categoryName = useMemo(() => {
    return (slug || "Products")
      .split("-")
      .map(
        (word) =>
          word.charAt(0).toUpperCase() + word.slice(1)
      )
      .join(" ");
  }, [slug]);

  /* ========================================
     UPDATE FILTERS
  ======================================== */

  function updateFilters(updates) {
    const next = new URLSearchParams(searchParams);

    Object.entries(updates).forEach(([key, value]) => {
      if (
        value === "" ||
        value === null ||
        value === undefined
      ) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });

    if (
      !Object.prototype.hasOwnProperty.call(
        updates,
        "page"
      )
    ) {
      next.delete("page");
    }

    setSearchParams(next);
  }

  function clearFilters() {
    setSearchParams({});
  }

  /* ========================================
     BRAND CHANGE
  ======================================== */

  function handleBrandChange(brandName, checked) {
    const next = new URLSearchParams(searchParams);

    const brands = new Set(next.getAll("brand"));

    if (checked) {
      brands.add(brandName);
    } else {
      brands.delete(brandName);
    }

    next.delete("brand");
    next.delete("page");

    [...brands]
      .sort()
      .forEach((name) => {
        next.append("brand", name);
      });

    setSearchParams(next);
  }

  /* ========================================
     FETCH PRODUCTS
  ======================================== */

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      setLoading(true);
      setError(null);

      try {
        const result = await getProducts({
          search,
          category: slug || "",
          brands: brandsKey
            ? brandsKey.split("\u0000")
            : [],
          ...getPriceRange(price),
          sort,
          page,
          limit: PAGE_SIZE
        });

        if (active) {
          setData(result);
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

    loadProducts();

    return () => {
      active = false;
    };
  }, [
    slug,
    search,
    price,
    brandsKey,
    sort,
    page,
    retryKey
  ]);

  /* ========================================
     DERIVED VALUES
  ======================================== */

  const pagination = data.pagination;

  const totalPages = pagination?.totalPages || 0;
  const currentPage = pagination?.page || page;

  const brandOptions = data.brandFacets || [];

  const isAuthError = getErrorStatus(error) === 401;

  const hasActiveFilters = Boolean(
    search || price || brandsKey || sort
  );

  /* ========================================
     RENDER
  ======================================== */

  return (
    <main className="plp-page">

      {/* ====================================
         BREADCRUMB
      ==================================== */}

      <nav
        className="plp-breadcrumb"
        aria-label="Breadcrumb"
      >
        <Link to="/">Home</Link>

        <span aria-hidden="true">›</span>

        <span aria-current="page">
          {categoryName}
        </span>
      </nav>

      <div className="plp-layout">

        {/* ==================================
           FILTER SIDEBAR
        ================================== */}

        <aside
          className="plp-sidebar"
          aria-labelledby="plp-filters-title"
        >

          {/* FILTER HEADER */}

          <div className="plp-sidebar-header">

            <button
              type="button"
              className="plp-filter-toggle"
              aria-expanded={filtersOpen}
              aria-controls="plp-filter-content"
              onClick={() => {
                setFiltersOpen((previous) => !previous);
              }}
            >
              <span
                id="plp-filters-title"
                className="plp-filter-title"
              >
                Filters
              </span>

              <span
                className="plp-filter-chevron"
                aria-hidden="true"
              >
                {filtersOpen ? "−" : "+"}
              </span>
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                className="plp-clear-button"
                onClick={clearFilters}
              >
                Clear all
              </button>
            )}

          </div>

          {/* FILTER CONTENT */}

          <div
            id="plp-filter-content"
            className={`plp-filter-content ${
              filtersOpen ? "is-open" : ""
            }`}
          >

            {/* ============================
               BRAND FILTER
            ============================ */}

            <section className="plp-filter-section">

              <button
                type="button"
                className="plp-filter-section-toggle"
                aria-expanded={brandOpen}
                aria-controls="plp-brand-options"
                onClick={() => {
                  setBrandOpen((previous) => !previous);
                }}
              >
                <span>Brand</span>

                <span aria-hidden="true">
                  {brandOpen ? "−" : "+"}
                </span>
              </button>

              <div
                id="plp-brand-options"
                className="plp-filter-section-content"
                hidden={!brandOpen}
              >

                {loading && brandOptions.length === 0 ? (
                  <BrandFilterSkeleton />
                ) : (
                  <div className="plp-filter-options">

                    {brandOptions.map(({ name, count }) => (
                      <label
                        key={name}
                        className="plp-filter-option"
                      >
                        <input
                          type="checkbox"
                          name="brand"
                          value={name}
                          checked={selectedBrands.includes(name)}
                          onChange={(event) => {
                            handleBrandChange(
                              name,
                              event.target.checked
                            );
                          }}
                        />

                        <span>{name}</span>

                        <small className="plp-brand-count">
                          ({count})
                        </small>
                      </label>
                    ))}

                  </div>
                )}

              </div>

            </section>

            {/* ============================
               PRICE FILTER
            ============================ */}

            <section className="plp-filter-section">

              <button
                type="button"
                className="plp-filter-section-toggle"
                aria-expanded={priceOpen}
                aria-controls="plp-price-options"
                onClick={() => {
                  setPriceOpen((previous) => !previous);
                }}
              >
                <span>Price</span>

                <span aria-hidden="true">
                  {priceOpen ? "−" : "+"}
                </span>
              </button>

              <div
                id="plp-price-options"
                className="plp-filter-section-content"
                hidden={!priceOpen}
              >

                <div className="plp-filter-options">

                  {PRICE_OPTIONS.map((option) => (
                    <label
                      key={option.value}
                      className="plp-filter-option"
                    >
                      <input
                        type="radio"
                        name="price"
                        value={option.value}
                        checked={price === option.value}
                        onChange={() => {
                          updateFilters({
                            price: option.value
                          });
                        }}
                      />

                      <span>{option.label}</span>
                    </label>
                  ))}

                </div>

              </div>

            </section>

          </div>

        </aside>

        {/* ==================================
           MAIN CONTENT
        ================================== */}

        <div className="plp-main">

          {/* HEADER */}

          <div className="plp-header">

            <div className="plp-heading">

              <h1>{categoryName}</h1>

              {!loading && !error && (
                <p className="plp-product-count">
                  {pagination?.total || 0} products
                </p>
              )}

            </div>

            {/* SORT */}

            <div className="plp-sort">

              <label htmlFor="plp-sort-select">
                Sort by
              </label>

              <select
                id="plp-sort-select"
                value={sort}
                onChange={(event) => {
                  updateFilters({
                    sort: event.target.value
                  });
                }}
              >
                {SORT_OPTIONS.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ))}
              </select>

            </div>

          </div>

          {/* ==================================
             LOADING
          ================================== */}

          {loading && (
            <ProductSkeleton count={PAGE_SIZE} />
          )}

          {/* ==================================
             ERRORS
          ================================== */}

          {!loading && error && !isAuthError && (
            <div
              className="plp-error"
              role="alert"
            >
              <p>
                We couldn't load the products.
                Please try again.
              </p>

              <button
                type="button"
                className="button button-secondary"
                onClick={() => {
                  setRetryKey((value) => value + 1);
                }}
              >
                Try again
              </button>
            </div>
          )}

          {/* ==================================
             EMPTY STATE
          ================================== */}

          {!loading &&
            !error &&
            data.products.length === 0 && (
              <div className="plp-empty">

                <h2>No products found</h2>

                <p>
                  Try adjusting your search or filters.
                </p>

                <button
                  type="button"
                  className="button button-secondary"
                  onClick={clearFilters}
                >
                  Clear filters
                </button>

              </div>
            )}

          {/* ==================================
             PRODUCTS
          ================================== */}

          {!loading &&
            !error &&
            data.products.length > 0 && (
              <>

                <div className="plp-products-grid">

                  {data.products.map((product) => (
                    <ProductCard
                      key={product.productId}
                      product={product}
                    />
                  ))}

                </div>

                {/* ==========================
                   PAGINATION
                ========================== */}

                {totalPages > 1 && (
                  <nav
                    className="plp-pagination"
                    aria-label="Product pages"
                  >

                    <span className="plp-pagination-info">
                      Page {currentPage} of {totalPages}
                    </span>

                    <div className="plp-pagination-actions">

                      <button
                        type="button"
                        className="button button-sm plp-pagination-button"
                        disabled={!pagination?.hasPreviousPage}
                        onClick={() => {
                          updateFilters({
                            page: currentPage - 1
                          });
                        }}
                      >
                        Previous
                      </button>

                      <span
                        className="plp-pagination-current"
                        aria-label={`Current page ${currentPage}`}
                        aria-current="page"
                      >
                        {currentPage}
                      </span>

                      <button
                        type="button"
                        className="button button-sm plp-pagination-button"
                        disabled={!pagination?.hasNextPage}
                        onClick={() => {
                          updateFilters({
                            page: currentPage + 1
                          });
                        }}
                      >
                        Next
                      </button>

                    </div>

                  </nav>
                )}

              </>
            )}

        </div>

      </div>

    </main>
  );
}