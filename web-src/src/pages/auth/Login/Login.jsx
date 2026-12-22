import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import useForm from "./useForm";
import Button from "../../../components/Button";
import FormControl from "../../../components/FormControl";

import { siteInfo } from "../../../helpers/site";
import { postRequest } from "../../../helpers/api";
import { setAuthCookie } from "../../../helpers/cookies";

import { EyeIcon, EyeOffIcon } from "../../../icons/Icon";
import { toast } from "../../../components/Toast";

import "./Login.css";

const loginImage = new URL(
  "../../../images/login-banner.webp",
  import.meta.url
).href;

const initialValues = {
  email: "",
  password: "",
};

function validate(values) {
  const errors = {};
  const email = values.email.trim();

  if (!email) {
    errors.email = "Email address is required";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address";
  }

  if (!values.password) {
    errors.password = "Password is required";
  }

  return errors;
}

function LoginField({
  id,
  label,
  form,
  type = "text",
  placeholder,
  autoComplete,
  showPassword,
  onToggle,
}) {
  const error = form.touched[id] ? form.errors[id] : "";
  const isPassword = type === "password";

  return (
    <div className="login-field">
      <label htmlFor={id}>{label}</label>

      <div className="login-input-wrap">
        <FormControl
          id={id}
          type={
            isPassword && showPassword
              ? "text"
              : type
          }
          size="sm"
          placeholder={placeholder}
          autoComplete={autoComplete}
          error={error}
          aria-describedby={
            error ? `${id}-error` : undefined
          }
          className={
            isPassword ? "login-password-input" : ""
          }
          {...form.register(id)}
        />

        {isPassword && (
          <button
            type="button"
            className="login-password-toggle"
            onClick={onToggle}
            aria-label={
              showPassword
                ? "Hide password"
                : "Show password"
            }
            aria-pressed={showPassword}
          >
            {showPassword ? (
              <EyeIcon size={20} />
            ) : (
              <EyeOffIcon size={20} />
            )}
          </button>
        )}
      </div>

      {error && (
        <span
          id={`${id}-error`}
          className="field-error"
          role="alert"
        >
          {error}
        </span>
      )}
    </div>
  );
}

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const { siteName } = siteInfo;

  const handleLogin = async (values) => {
    const payload = {
      email: values.email.trim().toLowerCase(),
      password: values.password,
    };

    try {
      const result = await postRequest("login", payload);

      const token =
        result?.token ||
        result?.body?.token ||
        result?.data?.token;

      if (!token || typeof token !== "string") {
        throw new Error(
          "Login response did not contain a valid token"
        );
      }

      setAuthCookie(token);

      toast.success(result?.message || "Login successful");

      navigate("/products", { replace: true });
    } catch (error) {
      toast.danger(
        error instanceof Error
          ? error.message
          : "Login failed. Please try again."
      );
    }
  };

  const form = useForm({
    initialValues,
    validate,
    onSubmit: handleLogin,
  });

  return (
    <main className="login-page">
      {/* Left visual section */}
      <section
        className="login-visual"
        aria-label={`${siteName} shopping experience`}
      >
        <img
          className="login-visual-image"
          src={loginImage}
          alt=""
        />

        <div className="login-visual-content">
          <Link to="/" className="login-brand">
            {siteName}
          </Link>

          <p className="login-visual-copy-description">
            Sign in to explore your favorites,
            discover new products, and continue shopping.
          </p>
        </div>
      </section>

      {/* Right login section */}
      <section
        className="login-form-section"
        aria-labelledby="login-title"
      >
        <div className="login-form-container">
          <div className="login-mobile-brand">
            <Link to="/" className="login-brand">
              {siteName}
            </Link>
          </div>

          <header className="login-header">
            <span className="login-eyebrow">
              WELCOME BACK
            </span>

            <h1 id="login-title">
              Sign in to your account
            </h1>

            <p>
              Enter your credentials to continue shopping.
            </p>
          </header>

          <form
            ref={form.formRef}
            className="login-form"
            onSubmit={form.handleSubmit}
            noValidate
          >
            <LoginField
              id="email"
              label="Email address"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              form={form}
            />

            <LoginField
              id="password"
              label="Password"
              type="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              form={form}
              showPassword={showPassword}
              onToggle={() =>
                setShowPassword((previous) => !previous)
              }
            />

            <Button
              type="submit"
              variant="primary"
              size="sm"
              fullWidth
              loading={form.isSubmitting}
              className="login-submit"
            >
              {form.isSubmitting
                ? "Signing in..."
                : "Sign in"}
            </Button>
          </form>

          <p className="login-signup">
            Don't have an account?{" "}
            <Link to="/register">
              Create account
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}