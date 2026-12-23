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


    const profile = result?.data?.profile

    if (!profile) {
        throw new Error('Profile information is unavailable')
    }


    return {
        email: profile.email || '',
        username: profile.username || ''
    }
}