import { getAuthCookie, removeAuthCookie } from './cookies'

const BASE_URL = process.env.API_BASE_URL

let unauthorizedHandler = null

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler
}

export function notifyUnauthorized() {
  unauthorizedHandler?.()
}

const buildUrl = (endpoint) => {
  if (!BASE_URL) {
    throw new Error('API_BASE_URL is not configured')
  }

  return `${BASE_URL.replace(/\/$/, '')}/${endpoint.replace(/^\//, '')}`
}


function createAuthError() {
  const error = new Error('Sign in to continue')

  error.status = 401
  error.code = 'UNAUTHENTICATED'

  return error
}


function getErrorMessage(result, status) {
  if (status === 401) {
    return 'Sign in to continue'
  }

  if (typeof result?.error === 'string') {
    return result.error
  }

  if (typeof result?.error?.message === 'string') {
    return result.error.message
  }

  if (typeof result?.body?.error === 'string') {
    return result.body.error
  }

  if (typeof result?.message === 'string') {
    return result.message
  }

  return `Request failed (${status})`
}


async function handleResponse(response) {
  const result = await response.json().catch(() => ({}))

  if (!response.ok) {
    const error = new Error(
      getErrorMessage(result, response.status)
    )

    error.status = response.status
    error.data = result

    if (response.status === 401) {
      error.code = 'UNAUTHENTICATED'

      removeAuthCookie()
    }

    throw error
  }

  return result
}


function buildHeaders(headers = {}, authenticated = false) {
  const requestHeaders = {
    Accept: 'application/json',
    ...headers
  }

  if (authenticated) {
    const token = getAuthCookie()

    if (!token) {
      throw createAuthError()
    }

    requestHeaders.Authorization = `Bearer ${token}`
  }

  return requestHeaders
}

/* ========================================
   GET REQUEST
======================================== */

export async function getRequest(
  endpoint,
  params = {},
  headers = {},
  authenticated = false
) {
  const query = new URLSearchParams(params).toString()
  const url = buildUrl(endpoint)

  const requestUrl = query
    ? `${url}${url.includes('?') ? '&' : '?'}${query}`
    : url

  const requestHeaders = buildHeaders(
    headers,
    authenticated
  )

  let response

  try {
    response = await fetch(requestUrl, {
      method: 'GET',
      headers: requestHeaders
    })
  } catch {
    throw new Error(
      'Network error. Please check your connection.'
    )
  }

  return handleResponse(response)
}

export async function postRequest(
  endpoint,
  data = {},
  headers = {},
  authenticated = false
) {
  const url = buildUrl(endpoint)

  const requestHeaders = buildHeaders(
    {
      'Content-Type': 'application/json',
      ...headers
    },
    authenticated
  )

  let response

  try {
    response = await fetch(url, {
      method: 'POST',
      headers: requestHeaders,
      body: JSON.stringify(data)
    })
  } catch {
    throw new Error(
      'Network error. Please check your connection.'
    )
  }

  return handleResponse(response)
}