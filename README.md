# Form & Field Product Catalog

A responsive React and Tailwind UI for browsing the product catalog, searching products, creating an account, signing in, and managing products.

## Run locally

Start the backend services, then run:

```sh
npm install
npm run dev
```

The Vite development server proxies `/api` to the product service at `http://localhost:8080` and `/auth` to the auth service at `http://localhost:8081`. Override these paths with `VITE_PRODUCT_API_URL` and `VITE_AUTH_API_URL` when deploying or using different API URLs.

Product reads are public. Creating a product requires signing in; deleting a product is available to users with the `ADMIN` role. Signup creates an account, after which the user signs in to receive a JWT. The UI validates saved sessions and sends the bearer token with authenticated API requests.
