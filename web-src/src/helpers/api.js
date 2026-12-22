import { getAuthCookie } from './cookies'

const BASE_URL = process.env.API_BASE_URL

const buildUrl = (endpoint) => {
  if (!BASE_URL) {
    throw new Error('API_BASE_URL is not configured')
  }

  return `${BASE_URL.replace(/\/$/, '')}/${endpoint.replace(/^\//, '')}`
}

function getErrorMessage(result, status) {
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

  if (status === 401) {
    return 'Your session has expired. Please sign in again.'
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

    throw error
  }

  return result
}

/**
 * GET request
 */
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

  const requestHeaders = {
    Accept: 'application/json',
    ...headers
  }

  if (authenticated) {
    const token = getAuthCookie()

    if (!token) {
      throw new Error('Please sign in to continue.')
    }

    requestHeaders.Authorization = `Bearer ${token}`
  }

  let response

  try {
    response = await fetch(requestUrl, {
      method: 'GET',
      headers: requestHeaders
    })
  } catch {
    throw new Error('Network error. Please check your connection.')
  }

  return handleResponse(response)
}

/**
 * POST request
 */
 
export async function postRequest(
  endpoint,
  data = {},
  headers = {},
  authenticated = false
) {
  const url = buildUrl(endpoint)

  const requestHeaders = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...headers
  }

  if (authenticated) {
    const token = getAuthCookie()

    if (!token) {
      throw new Error('Authentication token not found. Please sign in.')
    }

    requestHeaders.Authorization = `Bearer ${token}`
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: requestHeaders,
    body: JSON.stringify(data)
  })

  return handleResponse(response)
}