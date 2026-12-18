jest.mock('@adobe/aio-sdk', () => ({
  Core: { Logger: jest.fn() }
}))
jest.mock('../utils/database', () => ({
  connect: jest.fn(),
  findUserByEmail: jest.fn(),
  isDuplicateKeyError: jest.fn()
}))
jest.mock('../utils/credentials', () => ({ hashPassword: jest.fn() }))

const { Core } = require('@adobe/aio-sdk')
const { connect, findUserByEmail, isDuplicateKeyError } = require('../utils/database')
const { hashPassword } = require('../utils/credentials')
const { main } = require('../actions/users/register')

const params = {
  username: 'testuser',
  email: 'user@example.com',
  password: 'test-password',
  ALLOWED_ORIGINS: 'https://example.com',
  __ow_headers: { origin: 'https://example.com' }
}
let connection

beforeEach(() => {
  jest.resetAllMocks()
  Core.Logger.mockReturnValue({ info: jest.fn(), error: jest.fn() })
  connection = {
    users: { insertOne: jest.fn().mockResolvedValue({ insertedId: 'user-id' }) },
    close: jest.fn().mockResolvedValue()
  }
  connect.mockResolvedValue(connection)
  hashPassword.mockReturnValue('password-hash')
})

test('returns a success response without exposing the password', async () => {
  const result = await main(params)
  expect(result).toEqual({
    statusCode: 201,
    headers: expect.objectContaining({ 'Access-Control-Allow-Origin': 'https://example.com' }),
    body: {
      message: 'User registered successfully',
      user: {
        id: 'user-id',
        username: params.username,
        email: params.email,
        createdAt: expect.any(String)
      }
    }
  })
  expect(connection.close).toHaveBeenCalledTimes(1)
})

test('returns nested validation errors with details and CORS', async () => {
  expect(await main({ ...params, email: '' })).toEqual({
    error: {
      statusCode: 400,
      headers: expect.objectContaining({ 'Access-Control-Allow-Origin': 'https://example.com' }),
      body: { error: 'Validation failed', details: ['email is required'] }
    }
  })
  expect(connect).not.toHaveBeenCalled()
})

test.each(['lookup', 'insert'])('returns a nested conflict error for a duplicate during %s', async (stage) => {
  if (stage === 'lookup') findUserByEmail.mockResolvedValue({ _id: 'existing-id' })
  else {
    connection.users.insertOne.mockRejectedValue(new Error('duplicate'))
    isDuplicateKeyError.mockReturnValue(true)
  }
  expect(await main(params)).toEqual({
    error: {
      statusCode: 409,
      headers: expect.any(Object),
      body: { error: 'Email already registered' }
    }
  })
  expect(connection.close).toHaveBeenCalledTimes(1)
})

test.each([undefined, 'debug'])('returns a nested server error with debug details only at level %s', async (level) => {
  connect.mockRejectedValue(new Error('database unavailable'))
  const result = await main({ ...params, LOG_LEVEL: level })
  expect(result).toEqual({
    error: {
      statusCode: 500,
      headers: expect.any(Object),
      body: {
        error: 'Internal server error',
        ...(level === 'debug' ? { cause: 'database unavailable' } : {})
      }
    }
  })
})

test('preserves preflight responses', async () => {
  expect(await main({ ...params, __ow_method: 'options' })).toEqual({
    statusCode: 204,
    headers: expect.objectContaining({ 'Access-Control-Allow-Origin': 'https://example.com' }),
    body: ''
  })
  expect(connect).not.toHaveBeenCalled()
})

test('returns a nested error for unsupported methods', async () => {
  expect(await main({ ...params, __ow_method: 'get' })).toEqual({
    error: {
      statusCode: 405,
      headers: expect.any(Object),
      body: { error: 'Method not allowed' }
    }
  })
  expect(connect).not.toHaveBeenCalled()
})
