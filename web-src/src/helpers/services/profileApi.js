import { postRequest } from '../api'

const GET_PROFILE = `
  query GetProfile {
    profile {
      username
    }
  }
`

export async function getProfile() {
  const response = await postRequest(
    'graphql',
    {
      query: GET_PROFILE
    },
    {},
    true
  )

  const result = response?.body
    ? typeof response.body === 'string'
      ? JSON.parse(response.body)
      : response.body
    : response

  /* ========================================
     GRAPHQL ERRORS
  ======================================== */

  if (result?.errors?.length) {
    const graphqlError = result.errors[0]

    const error = new Error(
      graphqlError?.message || 'Unable to load profile'
    )

    error.code = graphqlError?.extensions?.code

    if (
      error.code === 'UNAUTHENTICATED' ||
      error.code === 'UNAUTHORIZED'
    ) {
      error.status = 401
    }

    throw error
  }

  /* ========================================
     PROFILE VALIDATION
  ======================================== */

  const profile = result?.data?.profile

  if (!profile) {
    throw new Error('Profile information is unavailable')
  }

  if (
    typeof profile.username !== 'string' ||
    !profile.username.trim()
  ) {
    throw new Error('Profile username is missing')
  }

  /* ========================================
     RETURN PROFILE
  ======================================== */

  return {
    username: profile.username.trim()
  }
}