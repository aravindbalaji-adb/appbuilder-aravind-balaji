import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getCategories } from "../../helpers/services/categoryApi";
import AuthFallback from "../../components/AuthFallback/AuthFallback";

import "./Home.css";

const SKELETON_ITEMS = Array.from({ length: 8 }, (_, index) => index);

/* ========================================
   CATEGORY SKELETON
======================================== */

function CategorySkeleton() {
  return (
    <div className="home-category-list skeleton" aria-hidden="true">
      {SKELETON_ITEMS.map((item) => (
        <div className="home-category-card" key={item}>
          <span className="home-category-image-wrap">
            <span className="home-category-skeleton-image" />
          </span>

          <span className="home-category-skeleton-text" />
        </div>
      ))}
    </div>
  );
}

/* ========================================
   CATEGORY CARD
======================================== */

function CategoryCard({ category }) {
  const [imageFailed, setImageFailed] = useState(false);

  const imageUrl =
    typeof category.imageUrl === "string"
      ? category.imageUrl.trim().replace(/^\[/, "")
      : "";

  const categoryPath =
    category.path || `/category/${encodeURIComponent(category.slug)}`;

  return (
    <Link
      to={categoryPath}
      className="home-category-card"
      title={category.title || category.name}
    >
      <span className="home-category-image-wrap">
        {imageUrl && !imageFailed ? (
          <img
            src={imageUrl}
            alt=""
            className="home-category-image"
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span className="home-category-placeholder" aria-hidden="true">
            {category.name?.charAt(0) || "?"}
          </span>
        )}
      </span>

      <span className="home-category-name">{category.name}</span>
    </Link>
  );
}

/* ========================================
   HOME PAGE
======================================== */

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await getCategories();

      setCategories(result);
    } catch (err) {
      setError(
        err instanceof Error ? err : new Error("Unable to load categories"),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  /* ========================================
     INITIAL API REQUEST
  ======================================== */

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  /* ========================================
     ERROR TYPE
  ======================================== */

  const isAuthError =
    error?.status === 401 ||
    error?.statusCode === 401 ||
    error?.message === "Authentication token not found. Please sign in.";

  /* ========================================
     RENDER
  ======================================== */

  if (isAuthError) return <AuthFallback />;
  return (
    <main className="home-page">
      <section
        className="home-categories"
        aria-labelledby="home-categories-title"
        aria-busy={loading}
      >
        {/* Section header */}
        <div className="home-categories-header">
          <h1 id="home-categories-title">Shop by category</h1>
        </div>

        {/* Loading */}
        {loading && <CategorySkeleton />}

        {/* Other API errors */}
        {!loading && error && !isAuthError && (
          <div className="home-categories-error" role="alert">
            <p>{error.message || "Unable to load categories"}</p>

            <button
              type="button"
              className="button button-secondary button-sm"
              onClick={loadCategories}
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty categories */}
        {!loading && !error && categories.length === 0 && (
          <p className="home-categories-empty">
            No categories available right now.
          </p>
        )}

        {/* Category listing */}
        {!loading && !error && categories.length > 0 && (
          <div className="home-category-list">
            {categories.map((category) => (
              <CategoryCard key={category.categoryId} category={category} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
