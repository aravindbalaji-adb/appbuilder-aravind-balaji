import React from "react";
import { Link, useNavigate } from "react-router-dom";

import Button from "../../components/Button";

import "./NotFound.css";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <main className="not-found-page">
      <section
        className="not-found-content"
        aria-labelledby="not-found-title"
      >
        <div className="not-found-illustration" aria-hidden="true">
          <span className="not-found-code">404</span>
        </div>

        <h1 id="not-found-title" className="not-found-title">
          Page not found
        </h1>

        <p className="not-found-description">
          We couldn't find the page you're looking for.
          It may have been moved or is no longer available.
        </p>

        <div className="not-found-actions">
          <Button
            type="button"
            variant="primary"
            onClick={() => navigate("/")}
          >
            Back to Home
          </Button>

          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate("/category/mobiles")}
          >
            Explore Products
          </Button>
        </div>
      </section>
    </main>
  );
}