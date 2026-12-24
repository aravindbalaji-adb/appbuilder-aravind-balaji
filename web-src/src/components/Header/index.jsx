import React, { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import FormControl from "../FormControl";
import Button from "../Button";
import { siteInfo } from "../../helpers/site";
import { SearchIcon, CartIcon, HeartIcon, UserIcon } from "../../icons/Icon";
import { getProfile } from "../../helpers/services/profileApi";
import { removeAuthCookie } from "../../helpers/cookies";
import { toast } from "../../components/Toast";

const logo = new URL("../../images/logo.svg", import.meta.url).href;

export default function Header({
  cartCount = 0,
  wishlistCount = 0,
  userName = "",
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const { siteName } = siteInfo;
  const [profileName, setProfileName] = useState("");

  const [search, setSearch] = useState(searchParams.get("search") || "");

  useEffect(() => {
    setSearch(searchParams.get("search") || "");
  }, [location.search]);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const profile = await getProfile();

        if (active) {
          setProfileName(profile.username);
        }
      } catch (error) {
        if (active) {
          setProfileName("");
        }
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();

    const query = search.trim();

    const categoryMatch = location.pathname.match(/^\/category\/([^/]+)\/?$/);

    if (categoryMatch) {
      const next = new URLSearchParams(location.search);

      if (query) {
        next.set("search", query);
      } else {
        next.delete("search");
      }

      next.delete("page");

      const queryString = next.toString();

      navigate(`${location.pathname}${queryString ? `?${queryString}` : ""}`);

      return;
    }

    if (query) {
      navigate(`/products?search=${encodeURIComponent(query)}`);
    } else {
      navigate("/products");
    }
  };

  const handleSearchChange = (event) => {
    const value = event.target.value;

    setSearch(value);

    if (value !== "") return;

    const next = new URLSearchParams(location.search);

    next.delete("search");
    next.delete("page");

    const queryString = next.toString();

    navigate(`${location.pathname}${queryString ? `?${queryString}` : ""}`, {
      replace: true,
    });
  };

  const handleLogout = () => {
    removeAuthCookie();

    toast.success("Logged out successfully");
    navigate("/login", {
      replace: true,
    });
  };

  return (
    <header className="site-header">
      <div className="site-header-container">
        <Link
          to="/"
          className="site-header-brand"
          aria-label={`${siteName} home`}
        >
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
            onChange={handleSearchChange}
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
          {(profileName || userName) && (
            <p className="site-header-action" aria-label="My account">
              <UserIcon />
              <span className="site-header-menu">
                {profileName || userName
                  ? `Hi, ${profileName || userName}`
                  : "Account"}
              </span>{" "}
            </p>
          )}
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
          <Button
            type="button"
            variant="primary"
            size="sm"
            className="site-header-logout"
            onClick={handleLogout}
          >
            Logout
          </Button>
        </nav>
      </div>
    </header>
  );
}
