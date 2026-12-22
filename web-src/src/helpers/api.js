const BASE_URL = process.env.API_BASE_URL

const buildUrl = (endpoint) => {
  if (!BASE_URL) {
    throw new Error('API_BASE_URL is not configured')
  }

  return `${BASE_URL.replace(/\/$/, '')}/${endpoint.replace(/^\//, '')}`
}

function getErrorMessage (result, status, method) {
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

  return `${method} request failed (${status})`
}

/**
 * Handle API responses.
 */
async function handleResponse (response, method) {
  const result = await response.json().catch(() => ({}))

  if (!response.ok) {
    const error = new Error(
      getErrorMessage(result, response.status, method)
    )

    error.status = response.status
    error.data = result

    throw error
  }

  return result
}

/**
 * GET API request.
 */
export async function getRequest (endpoint, params = {}, headers = {}) {
  const query = new URLSearchParams(params).toString()
  const url = buildUrl(endpoint)

  const requestUrl = query
    ? `${url}${url.includes('?') ? '&' : '?'}${query}`
    : url

  let response

  try {
    response = await fetch(requestUrl, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        ...headers
      }
    })
  } catch {
    throw new Error('Network error. Please check your connection.')
  }

  return handleResponse(response, 'GET')
}

/**
 * POST API request.
 */
export async function postRequest (endpoint, data = {}, headers = {}) {
  const url = buildUrl(endpoint)

  let response

  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...headers
      },
      body: JSON.stringify(data)
    })
  } catch {
    throw new Error('Network error. Please check your connection.')
  }

  return handleResponse(response, 'POST')
}