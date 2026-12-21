import React, { useState } from "react";
import { Link } from "react-router-dom";

import useForm from "./useForm";
import Button from "../../../components/Button";
import FormControl from "../../../components/FormControl";
import { siteInfo } from "../../../helpers/site";
import { EyeIcon, EyeOffIcon } from "../../../icons/Icon";
import { postRequest } from "../../../helpers/api";
import "./Register.css";

const registerImage = new URL(
  "../../../images/register-banner.webp",
  import.meta.url,
).href;

const initialValues = {
  username: "",
  email: "",
  password: "",
  confirmPassword: "",
  acceptTerms: false,
};

function validate(values) {
  const errors = {};
  const username = values.username.trim();
  const email = values.email.trim();

  if (!username) {
    errors.username = "Username is required";
  } else if (username.length < 3) {
    errors.username = "Enter at least 3 characters";
  } else if (username.length > 30) {
    errors.username = "Username cannot exceed 30 characters";
  } else if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    errors.username = "Use letters, numbers, or underscores only";
  }

  if (!email) {
    errors.email = "Email address is required";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address";
  }

  if (!values.password) {
    errors.password = "Password is required";
  } else if (values.password.length < 8) {
    errors.password = "Use at least 8 characters";
  } else if (values.password.length > 128) {
    errors.password = "Use 128 characters or fewer";
  } else if (!/[A-Z]/.test(values.password)) {
    errors.password = "Include an uppercase letter";
  } else if (!/[a-z]/.test(values.password)) {
    errors.password = "Include a lowercase letter";
  } else if (!/[0-9]/.test(values.password)) {
    errors.password = "Include a number";
  } else if (!/[^a-zA-Z0-9]/.test(values.password)) {
    errors.password = "Include a special character";
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "Please confirm your password";
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Passwords do not match";
  }

  if (!values.acceptTerms) {
    errors.acceptTerms = "Please accept the terms to continue";
  }

  return errors;
}

function RegisterField({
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
    <div className="register-field">
      <label htmlFor={id}>{label}</label>

      <div className="register-input-wrap">
        <FormControl
          id={id}
          type={isPassword && showPassword ? "text" : type}
          size="sm"
          placeholder={placeholder}
          autoComplete={autoComplete}
          error={error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={isPassword ? "register-password-input" : ""}
          {...form.register(id)}
        />

        {isPassword && (
          <button
            type="button"
            className="register-password-toggle"
            onClick={onToggle}
            aria-label={showPassword ? `Hide ${label}` : `Show ${label}`}
            aria-pressed={showPassword}
          >
            {showPassword ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
          </button>
        )}
      </div>

      {error && (
        <span id={`${id}-error`} className="field-error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const { siteName } = siteInfo;

  const handleRegister = async (values) => {
    setServerError("");
    setSuccessMessage("");

    const payload = {
      username: values.username.trim(),
      email: values.email.trim().toLowerCase(),
      password: values.password,
    };

    try {
      const result = await postRequest("register", payload);

      setSuccessMessage(result?.message || "Account created successfully!");
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : "Registration failed. Please try again.",
      );
    }
  };

  const form = useForm({
    initialValues,
    validate,
    onSubmit: handleRegister,
  });

  const password = form.values.password;

  const requirements = [
    {
      label: "8 or more characters",
      valid: password.length >= 8,
    },
    {
      label: "Uppercase and lowercase letters",
      valid: /[A-Z]/.test(password) && /[a-z]/.test(password),
    },
    {
      label: "At least one number",
      valid: /[0-9]/.test(password),
    },
    {
      label: "At least one special character",
      valid: /[^a-zA-Z0-9]/.test(password),
    },
  ];

  const termsField = form.register("acceptTerms");
  const termsError = form.touched.acceptTerms && form.errors.acceptTerms;

  return (
    <main className="register-page">
      <section
        className="register-visual"
        aria-label={`${siteName} shopping experience`}
      >
        <img
          className="register-visual-image"
          src={registerImage}
          alt="Register Banner"
        />

        <div className="register-visual-content">
          <Link to="/" className="register-brand">
            {siteName}
          </Link>

          <div className="register-visual-copy">
            <span className="register-eyebrow">YOUR STYLE. YOUR STORE.</span>

            <h2>
              Discover more.
              <br />
              Shop better.
            </h2>

            <p>
              Explore products you love, save your favorites, and enjoy a
              seamless shopping experience.
            </p>
          </div>

          <p className="register-visual-footer">
            © {siteName}. All rights reserved.
          </p>
        </div>
      </section>

      <section
        className="register-form-section"
        aria-labelledby="register-title"
      >
        <div className="register-form-container">
          <div className="register-mobile-brand">
            <Link to="/" className="register-brand">
              {siteName}
            </Link>
          </div>

          <header className="register-header">
            <span className="register-eyebrow">GET STARTED</span>

            <h1 id="register-title">Create your account</h1>

            <p>Join {siteName} and discover a better way to shop.</p>
          </header>

          <form
            ref={form.formRef}
            className="register-form"
            onSubmit={form.handleSubmit}
            noValidate
          >
            <RegisterField
              id="username"
              label="Username"
              placeholder="Enter your username"
              autoComplete="username"
              form={form}
            />

            <RegisterField
              id="email"
              label="Email address"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              form={form}
            />

            <RegisterField
              id="password"
              label="Password"
              type="password"
              placeholder="Create a strong password"
              autoComplete="new-password"
              form={form}
              showPassword={showPassword}
              onToggle={() => setShowPassword((previous) => !previous)}
            />

            <ul className="register-requirements">
              {requirements.map((requirement) => (
                <li
                  key={requirement.label}
                  className={
                    requirement.valid
                      ? "register-requirement is-valid"
                      : "register-requirement"
                  }
                >
                  <span aria-hidden="true">
                    {requirement.valid ? "✓" : "○"}
                  </span>
                  {requirement.label}
                </li>
              ))}
            </ul>

            <RegisterField
              id="confirmPassword"
              label="Confirm password"
              type="password"
              placeholder="Re-enter your password"
              autoComplete="new-password"
              form={form}
              showPassword={showConfirm}
              onToggle={() => setShowConfirm((previous) => !previous)}
            />

            <div className="register-terms">
              <input
                id="acceptTerms"
                name={termsField.name}
                type="checkbox"
                checked={form.values.acceptTerms}
                onChange={termsField.onChange}
                onBlur={termsField.onBlur}
                aria-invalid={Boolean(termsError)}
                aria-describedby={termsError ? "acceptTerms-error" : undefined}
              />

              <label htmlFor="acceptTerms">
                I agree to the <Link to="/terms">Terms of Service</Link> and{" "}
                <Link to="/privacy">Privacy Policy</Link>.
              </label>
            </div>

            {termsError && (
              <span id="acceptTerms-error" className="field-error" role="alert">
                {termsError}
              </span>
            )}

            {serverError && (
              <div className="register-alert register-alert-error" role="alert">
                {serverError}
              </div>
            )}

            {successMessage && (
              <div
                className="register-alert register-alert-success"
                role="status"
              >
                {successMessage}
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="sm"
              fullWidth
              loading={form.isSubmitting}
              className="register-submit"
            >
              {form.isSubmitting ? "Loading..." : "Create account"}
            </Button>
          </form>

          <p className="register-signin">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
