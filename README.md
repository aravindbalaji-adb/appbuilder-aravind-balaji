# aravindappbuilder

Welcome to my Adobe I/O Application!

Stage URL: https://266146-aravindappbuilder-stage.adobeio-static.net/ 

## Setup

- Populate the `.env` file in the project root and fill it as shown [below](#env)

## Local Dev

- `aio app run` to start your local Dev server
- App will run on `localhost:9080` by default

By default the UI will be served locally but actions will be deployed and served from Adobe I/O Runtime. To run your actions locally use the `aio app dev` option.
  
For more information on the difference between `aio app run` and `aio app dev`, see [here](https://developer.adobe.com/app-builder/docs/guides/development/#aio-app-dev-vs-aio-app-run)

## Test & Coverage

- Run `aio app test` to run unit tests for ui and actions
- Run `aio app test --e2e` to run e2e tests

## Registration Responses

Registration uses `successResponse` and `errorResponse` from `actions/utils.js`.
Success returns `{ statusCode, headers, body }`; errors return
`{ error: { statusCode, headers, body } }`. CORS headers and validation details
are preserved. Internal error causes are included only when `LOG_LEVEL` is `debug`.

## Deploy & Cleanup

- `aio app deploy` to build and deploy all actions on Runtime and static files to CDN
- `aio app undeploy` to undeploy the app

## Config

### `.env`

You can generate this file using the command `aio app use`. 

```bash
# This file must **not** be committed to source control

## please provide your Adobe I/O Runtime credentials
# AIO_RUNTIME_AUTH=
# AIO_RUNTIME_NAMESPACE=
```

### `app.config.yaml`

- Main configuration file that defines an application's implementation. 
- More information on this file, application configuration, and extension configuration 
  can be found [here](https://developer.adobe.com/app-builder/docs/guides/configuration/#appconfigyaml)

#### Action Dependencies

- You have two options to resolve your actions' dependencies:

  1. **Packaged action file**: Add your action's dependencies to the root
   `package.json` and install them using `npm install`. Then set the `function`
   field in `app.config.yaml` to point to the **entry file** of your action
   folder. We will use `webpack` to package your code and dependencies into a
   single minified js file. The action will then be deployed as a single file.
   Use this method if you want to reduce the size of your actions.

  2. **Zipped action folder**: In the folder containing the action code add a
     `package.json` with the action's dependencies. Then set the `function`
     field in `app.config.yaml` to point to the **folder** of that action. We will
     install the required dependencies within that directory and zip the folder
     before deploying it as a zipped action. Use this method if you want to keep
     your action's dependencies separated.

## Debugging in VS Code

While running your local server (`aio app dev`), both UI and actions can be debugged. To do so follow the instructions [here](https://developer.adobe.com/app-builder/docs/guides/development/#debugging)

## Typescript support for UI

To use typescript use `.tsx` extension for react components and add a `tsconfig.json` 
and make sure you have the below config added
```
 {
  "compilerOptions": {
      "jsx": "react"
    }
  } 
```


# QuickKart

A responsive e-commerce QuickKart built with **React** and **Adobe App Builder**, backed by GraphQL actions and App Builder Database. The application includes account registration and login, category discovery, product listing with pagination and brand facets, and product details. Catalog ingestion is separated into an Adobe IMS-protected administrative GraphQL action.

## Features

- Registration and login with application-level JWT authentication
- Authenticated profile retrieval
- Category listing and ordering
- Product listing with search/filter/sort inputs, pagination and brand facets
- Product detail pages with image galleries and specifications
- Reusable UI components, loading skeletons, notifications, and a shared design system
- Bulk category/product insertion through a separate administrative GraphQL API

## Architecture

| Layer | Implementation |
| --- | --- |
| Frontend | React, reusable components and design-system styles |
| Customer API | `actions/graphql` (GraphQL, existing application JWT rules) |
| Admin API | `actions/graphql-admin` (GraphQL, Adobe IMS-protected Runtime action) |
| Persistence | App Builder Database through shared `actions/utils` helpers |
| Deployment | Adobe App Builder / Adobe I/O Runtime |

**Security boundary:** `require-adobe-auth: true` protects the entire `graphql-admin` Runtime action, not individual mutations. Keep bulk mutations out of the customer-facing GraphQL schema. A valid IMS token authenticates a caller; catalog-write authorization must also be enforced according to your application's policy.

## Project structure

```text
.
├── app.config.yaml
├── actions/
│   ├── generic/
│   │   └── index.js
│   ├── graphql/
│   │   ├── index.js
│   │   ├── schema.js
│   │   └── resolvers/
│   │       ├── categoryResolver.js
│   │       ├── loginResolver.js
│   │       ├── productDetailsResolver.js
│   │       ├── productResolver.js
│   │       ├── profileResolver.js
│   │       └── registerResolver.js
│   ├── graphql-admin/
│   │   ├── index.js
│   │   ├── schema.js
│   │   └── resolvers/
│   │       ├── bulkCategoryResolver.js
│   │       └── bulkProductResolver.js
│   └── utils/
│       ├── schemas/
│       │   ├── categorySchema.js
│       │   ├── productSchema.js
│       │   └── userSchema.js
│       ├── validators/
│       │   ├── categoryValidator.js
│       │   ├── getProductValidator.js
│       │   ├── productValidator.js
│       │   └── userValidator.js
│       ├── authMiddleware.js
│       ├── config.js
│       ├── credentials.js
│       ├── cryptoUtils.js
│       ├── db.js
│       ├── http.js
│       ├── jwt.js
│       └── utils.js
└── web-src/
    └── src/
        ├── components/
        │   ├── AuthFallback/
        │   ├── AuthGuard/
        │   ├── Button/
        │   ├── Footer/
        │   ├── FormControl/
        │   ├── Header/
        │   ├── HomeBanner/
        │   ├── ProductCard/
        │   ├── Skeleton/
        │   └── Toast/
        ├── design-system/
        │   ├── base/
        │   ├── components/
        │   ├── tokens/
        │   └── utilities/
        ├── fonts/
        ├── helpers/
        │   └── services/
        ├── html/
        ├── icons/
        ├── images/
        ├── pages/
        │   ├── auth/
        │   │   ├── Login/
        │   │   └── Register/
        │   ├── ComingSoon/
        │   ├── NotFound/
        │   ├── ProductDetails/
        │   └── ProductListing/
        └── styles/
            ├── fonts.css
            ├── lazy-styles.css
            └── styles.css
```

## Prerequisites

- Node.js compatible with the project's `package.json` and Adobe I/O Runtime `nodejs:22` actions
- Adobe App Builder CLI (`aio`) and access to the appropriate Developer Console workspace
- Configured App Builder Database access and Adobe IMS credentials
- Project dependencies installed according to the repository lockfile


## API endpoints

Stage endpoints used in this project:

- Customer GraphQL: `https://266146-aravindappbuilder-stage.adobeio-static.net/api/v1/web/AppBuilder/graphql`
- Admin GraphQL: `https://266146-aravindappbuilder-stage.adobeio-static.net/api/v1/web/AppBuilder/graphql-admin`

Both endpoints accept HTTP POST requests with Content-Type: application/json and a JSON body containing query and optional variables or operationName.

Public registration and login do not require an application JWT. For protected customer operations, use Authorization: Bearer <QUICKKART_JWT>. The application's authentication middleware will validate user token before executing protected resolvers.

The Admin GraphQL endpoint requires Authorization: Bearer <ADOBE_IMS_ACCESS_TOKEN>, which is automatically validated by Adobe IMS through require-adobe-auth: true. Appropriate catalog-write authorization must also be enforced.

### 1. Register

```json
{
  "query": "mutation RegisterUser($input: RegisterUserInput!) { registerUser(input: $input) { success message } }",
  "variables": {
    "input": {
      "username": "example-user",
      "email": "example@example.com",
      "password": "<PASSWORD>"
    }
  }
}
```

### 2. Login

```json
{
  "query": "mutation LoginUser($input: LoginUserInput!) { loginUser(input: $input) { success message token } }",
  "variables": {
    "input": {
      "email": "example@example.com",
      "password": "<PASSWORD>"
    }
  }
}
```

### 3. Profile

```json
{
  "query": "query GetProfile { profile { username } }"
}
```

### 4. Categories

```json
{
  "query": "query GetCategories { categories(sort: \"ASC\") { slug name path imageUrl categoryId } }"
}
```

### 5. Product listing (PLP)

```json
{
  "query": "query GetProducts($search: String, $page: Int, $limit: Int) { products(search: $search, page: $page, limit: $limit) { message products { productId name slug path image brand currency rating reviews subtitle price offerPrice category } pagination { page limit total totalPages hasNextPage hasPreviousPage } brandFacets { name count } } }",
  "variables": {
    "search": "Apple",
    "page": 1,
    "limit": 10
  }
}
```


### 6. Product details (PDP)

```json
{
  "query": "query GetProductDetails($category: String!, $slug: String!) { productDetails(category: $category, slug: $slug) { productId categoryId name slug title description subtitle path image category brand currency rating reviews price offerPrice offerPercentage gallery specifications { name value } } }",
  "variables": {
    "category": "mobile",
    "slug": "apple-iphone-17"
  }
}
```


## Administrative mutations

Send these to **`graphql-admin` only**, with an Adobe IMS bearer token. The public schema must not expose these mutations.

### Bulk add categories

```json
{
  "query": "mutation BulkAddCategories($categories: [CategoryInput!]!) { bulkAddCategories(categories: $categories) { success message count } }",
  "variables": {
    "categories": [
      {
        "categoryId": "CAT-MOB",
        "name": "Mobiles",
        "slug": "mobiles",
        "path": "/category/mobiles",
        "title": "Mobiles",
        "description": "Browse mobile phones",
        "imageUrl": "https://main--ecommerce-eds--aravindbalaji-adb.aem.live/assets/shop-categories/category-mobile.webp",
        "sortOrder": 1
      }
    ]
  }
}
```

### Bulk add products

```json
{
  "query": "mutation BulkAddProducts($products: [ProductInput!]!) { bulkAddProducts(products: $products) { success message count } }",
  "variables": {
    "products": [
      {
        "productId": "APL-IP17",
        "categoryId": "CAT-MOB",
        "name": "Apple iPhone 17",
        "slug": "apple-iphone-17",
        "title": "Apple iPhone 17 | QuickKart",
        "path": "/products/mobiles/iphone-17",
        "category": "mobile",
        "brand": "Apple",
        "currency": "INR",
        "defaultVariantId": "APL-IP17-BLK",
        "price": 89999,
        "offerPrice": 84999,
        "gallery": [
          "https://main--ecommerce-eds--aravindbalaji-adb.aem.live/pages/products/mobiles/media_1b13e1f8e84159aece9302c466a96b0846021996c.jpg?width=2000&format=webply&optimize=medium",
          "https://main--ecommerce-eds--aravindbalaji-adb.aem.live/pages/products/mobiles/media_1ebde1040a802c1d4cf472c28d259a87b2e58907c.jpg?width=2000&format=webply&optimize=medium",
          "https://main--ecommerce-eds--aravindbalaji-adb.aem.live/pages/products/mobiles/media_110f43de8da6cdbf60f574d59d876b0424611a36d.jpg?width=2000&format=webply&optimize=medium",
          "https://main--ecommerce-eds--aravindbalaji-adb.aem.live/pages/products/mobiles/media_188a4e83946cd88faa6e7c93f25c2a7bd74098489.jpg?width=2000&format=webply&optimize=medium",
          "https://main--ecommerce-eds--aravindbalaji-adb.aem.live/pages/products/mobiles/media_14c280cc8c81af0d6f8dcbdc97aba601a1e16ccd6.jpg?width=2000&format=webply&optimize=medium"
        ],
        "specifications": [
          { "name": "Storage", "value": "128GB" }
        ]
      }
    ]
  }
}
```

 