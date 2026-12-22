import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import FormControl from "../FormControl";
import Button from "../Button";
import { siteInfo } from "../../helpers/site";
import { SearchIcon, CartIcon, HeartIcon, UserIcon } from "../../icons/Icon";

const logo = new URL("../../images/logo.svg", import.meta.url).href;

export default function Header({
  cartCount = 0,
  wishlistCount = 0,
  userName = "",
}) {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const { siteName } = siteInfo;

  const handleSearch = (event) => {
    event.preventDefault();

    const query = search.trim();

    if (!query) return;

    navigate(`/products?search=${encodeURIComponent(query)}`);
  };

  return (
    <header className="site-header">
      <div className="site-header-container">
        <Link to="/products" className="site-header-brand">
          <img src={logo} alt={siteName} />
        </Link>

        <form
          className="site-header-search"
          role="search"
          onSubmit={handleSearch}
        >
          <FormControl
            type="search"
            name="search"
            size="sm"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search for products, brands and more..."
            aria-label="Search products"
          />

          <Button
            type="submit"
            variant="primary"
            size="sm"
            className="site-header-search-button"
            aria-label="Search"
          >
            <SearchIcon />
          </Button>
        </form>

        <nav className="site-header-actions" aria-label="Account and shopping">
          <Link
            to="/category/mobiles"
            className="site-header-action"
            aria-label="shop"
          >
            <span className="site-header-menu link">Shop</span>
          </Link>
          <Link to="/help" className="site-header-action" aria-label="help">
            <span className="site-header-menu link">Help</span>
          </Link>
          <Link
            to="/profile"
            className="site-header-action"
            aria-label="My account"
          >
            <UserIcon />

            <span className="site-header-menu">
              {userName ? `Hi, ${userName}` : "Account"}
            </span>
          </Link>

          <Link
            to="/wishlist"
            className="site-header-action"
            aria-label={`Wishlist, ${wishlistCount} items`}
          >
            <HeartIcon />

            {wishlistCount > 0 && (
              <span className="site-header-badge">{wishlistCount}</span>
            )}
          </Link>

          <Link
            to="/cart"
            className="site-header-action"
            aria-label={`Cart, ${cartCount} items`}
          >
            <CartIcon />

            {cartCount > 0 && (
              <span className="site-header-badge">{cartCount}</span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
