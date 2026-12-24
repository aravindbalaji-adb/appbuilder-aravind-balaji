import { postRequest } from '../api'

const REGISTER_USER = `
  mutation RegisterUser($input: RegisterUserInput!) {
    registerUser(input: $input) {
      success
      message
    }
  }
`

export async function registerUser(payload) {
  const response = await postRequest(
    'graphql',
    {
      query: REGISTER_USER,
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
      graphqlError?.message || 'Registration failed'
    )

    error.code = graphqlError?.extensions?.code

    if (error.code === 'CONFLICT') {
      error.status = 409
    }

    if (error.code === 'BAD_USER_INPUT') {
      error.status = 400
    }

    throw error
  }

  const registration = result?.data?.registerUser

  if (!registration?.success) {
    throw new Error(
      registration?.message || 'Registration failed'
    )
  }

  return {
    success: registration.success,
    message: registration.message
  }
}