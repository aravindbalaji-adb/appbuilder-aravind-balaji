'use strict'

const { GraphQLError } = require('graphql')

async function getProfile(parent, args, context) {
  const user = context.user

  if (!user) {
    throw new GraphQLError('Authentication required', {
      extensions: {
        code: 'UNAUTHENTICATED'
      }
    })
  }

  return {
    email: user.email,
    username: user.username
  }
}

module.exports = {
  getProfile
}