import { postRequest } from '../api'

const GET_PRODUCT_DETAILS = `
  query GetProductDetails($category: String!, $slug: String!) {
    productDetails(category: $category, slug: $slug) {
      productId
      categoryId
      name
      slug
      title
      description
      subtitle
      path
      image
      category
      brand
      currency
      rating
      reviews
      price
      offerPrice
      offerPercentage
      gallery
      specifications {
        name
        value
      }
    }
  }
`

export async function getProductDetails(category, slug) {
  const response = await postRequest(
    'graphql',
    {
      query: GET_PRODUCT_DETAILS,
      variables: {
        category,
        slug
      }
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
    throw new Error(
      result.errors[0]?.message || 'Unable to load product'
    )
  }

  return result?.data?.productDetails || null
}