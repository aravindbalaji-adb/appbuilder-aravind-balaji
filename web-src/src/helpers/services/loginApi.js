import { postRequest } from '../api'

const LOGIN_USER = `
  mutation LoginUser($input: LoginUserInput!) {
    loginUser(input: $input) {
      success
      message
      token
    }
  }
`

export async function loginUser(payload) {
  const response = await postRequest(
    'graphql',
    {
      query: LOGIN_USER,
      variables: {
        input: payload
      }
    },
    {},
    false
  )

  const result = response?.body
    ? typeof response.body === 'string'
      ? JSON.parse(response.body)
      : response.body
    : response

  if (result?.errors?.length) {
    const graphqlError = result.errors[0]

    const error = new Error(
      graphqlError?.message || 'Login failed'
    )

    error.code = graphqlError?.extensions?.code

    if (error.code === 'INVALID_CREDENTIALS') {
      error.status = 401
    }

    if (error.code === 'BAD_USER_INPUT') {
      error.status = 400
    }

    throw error
  }

  const login = result?.data?.loginUser

  if (!login?.success || !login?.token) {
    throw new Error(
      login?.message || 'Login failed'
    )
  }

  return {
    success: login.success,
    message: login.message,
    token: login.token
  }
}