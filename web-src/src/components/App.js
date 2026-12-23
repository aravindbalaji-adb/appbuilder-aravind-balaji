/*
 * <license header>
 */

import React, { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { Provider, defaultTheme, Grid, View } from "@adobe/react-spectrum";
import { Navigate } from "react-router-dom";
import ErrorBoundary from "react-error-boundary";
import AuthGuard from "./AuthGuard/AuthGuard";
import Login from "../pages/auth/Login/Login";
import NotFound from "../pages/NotFound/NotFound";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import SideBar from "./SideBar";
import ActionsForm from "./ActionsForm";
import { About } from "./About";
import Register from "../pages/auth/Register/Register";
import { ToastProvider } from "./Toast";
import Header from "./Header";
import Footer from "./Footer";
import Home from "../pages/Home/Home";
import ProductListing from "../pages/ProductListing/ProductListing";
import ProductDetails from "../pages/ProductDetails/ProductDetails";
import ComingSoon from "../pages/ComingSoon/ComingSoon";

function ShopLayout() {
  return (
    <>
      <Header />
      <Outlet />
      <Footer />
    </>
  );
}
function AppContent(props) {
  const { pathname } = useLocation();

  const showSidebar = ["/actions", "/about"].includes(pathname);

  return (
    <Grid
      areas={showSidebar ? ["sidebar content"] : ["content"]}
      columns={showSidebar ? ["256px", "3fr"] : ["1fr"]}
      rows={["auto"]}
      height="100vh"
      gap="size-100"
    >
      {showSidebar && (
        <View gridArea="sidebar" backgroundColor="gray-200" padding="size-200">
          <SideBar />
        </View>
      )}

      <View gridArea="content" padding={showSidebar ? "size-200" : "size-0"}>
        <Routes>
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />

          <Route
            path="/actions"
            element={<ActionsForm runtime={props.runtime} ims={props.ims} />}
          />

          <Route path="/about" element={<About />} />
          <Route element={<AuthGuard />}>
            <Route element={<ShopLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/category/:slug" element={<ProductListing />} />
              <Route
                path="/products/:category/:slug"
                element={<ProductDetails />}
              />

              {/* ComingSoon */}
              <Route path="/wishlist" element={<ComingSoon type="wishlist" />} />
              <Route path="/cart" element={<ComingSoon type="cart" />} />
              <Route path="/help" element={<ComingSoon type="help" />} />
              <Route path="/returns" element={<ComingSoon type="returns" />} />
              <Route path="/orders" element={<ComingSoon type="orders" />} />
              <Route path="/terms" element={<ComingSoon type="terms" />} />
              <Route path="/privacy" element={<ComingSoon type="privacy" />} />
              <Route path="/social" element={<ComingSoon type="social" />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFound />} />

        </Routes>
      </View>
    </Grid>
  );
}

function App(props) {
  useEffect(() => {
    console.log("runtime object:", props.runtime);
    console.log("ims object:", props.ims);

    props.runtime.on("configuration", ({ imsOrg, imsToken, locale }) => {
      console.log("configuration change", { imsOrg, imsToken, locale });
    });

    props.runtime.on("history", ({ type, path }) => {
      console.log("history change", { type, path });
    });
  }, [props.runtime, props.ims]);

  function onError(error, componentStack) {
    console.error("Application error:", error, componentStack);
  }

  function FallbackComponent({ componentStack, error }) {
    return (
      <React.Fragment>
        <h1 style={{ textAlign: "center" }}>Something went wrong :(</h1>

        <pre>{componentStack + "\n" + error.message}</pre>
      </React.Fragment>
    );
  }

  return (
    <ErrorBoundary onError={onError} FallbackComponent={FallbackComponent}>
      <Router>
        <Provider theme={defaultTheme} colorScheme="light">
          <AppContent runtime={props.runtime} ims={props.ims} />
          <ToastProvider />
        </Provider>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
