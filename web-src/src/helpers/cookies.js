const TOKEN_COOKIE = "quickkart_auth";

export function setAuthCookie(token) {
  if (!token || typeof token !== "string") {
    throw new Error("Invalid authentication token");
  }

  if (window.location.protocol !== "https:") {
    throw new Error("HTTPS is required for authentication");
  }

  const maxAge = 24 * 60 * 60;

  document.cookie = [
    `${TOKEN_COOKIE}=${encodeURIComponent(token)}`,
    "Path=/",
    `Max-Age=${maxAge}`,
    "SameSite=Strict",
    "Secure",
  ].join("; ");
}

export function getAuthCookie() {
  const cookie = document.cookie
    .split("; ")
    .find((item) => item.startsWith(`${TOKEN_COOKIE}=`));

  if (!cookie) {
    return null;
  }

  return decodeURIComponent(
    cookie.substring(TOKEN_COOKIE.length + 1)
  );
}

export function removeAuthCookie() {
  document.cookie = [
    `${TOKEN_COOKIE}=`,
    "Path=/",
    "Max-Age=0",
    "SameSite=Strict",
    "Secure",
  ].join("; ");
}


