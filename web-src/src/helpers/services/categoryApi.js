import { postRequest } from '../api'

const GET_CATEGORIES = `
  query GetCategories {
    categories(sort: "ASC") {
      slug
      name
      path
      imageUrl
      categoryId
    }
  }
`

export async function getCategories() {
    const response = await postRequest(
        'graphql',
        {
            query: GET_CATEGORIES
        },
        {},
        true
    )

    // Support both direct GraphQL and wrapped action responses.
    let result = response

    if (result?.body) {
        result = typeof result.body === 'string'
            ? JSON.parse(result.body)
            : result.body
    }

    if (result?.errors?.length) {
        throw new Error(
            result.errors[0]?.message || 'Unable to load categories'
        )
    }

    const categories = result?.data?.categories

    if (!categories) {
        return []
    }

    return (Array.isArray(categories) ? categories : [categories])
        .filter(Boolean)
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
}