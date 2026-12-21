
const BASE_URL =
  process.env.API_BASE_URL || 'https://266146-aravindappbuilder-stage.adobeio-static.net/api/v1/web/AppBuilder'

const buildUrl = (endpoint) =>  `${BASE_URL}/${endpoint.replace(/^\//, '')}`

/**
 * GET API request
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

  const result = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(
      result?.error?.message ||
      result?.message ||
      `GET request failed (${response.status})`
    )
  }

  return result
}

/**
 * POST API request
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

  const result = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(
      result?.error?.message ||
      result?.message ||
      `POST request failed (${response.status})`
    )
  }

  return result
}