export type Category = {
  id?: number
  name: string
  description?: string
}

export type Product = {
  id: number
  name: string
  description: string
  price: number
  category?: Category | null
  imageUrl?: string | null
}

export type User = {
  email: string
  role: string
}

const productApiUrl = import.meta.env.VITE_PRODUCT_API_URL ?? '/api'
const authApiUrl = import.meta.env.VITE_AUTH_API_URL ?? '/auth'

async function request<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers = new Headers(options.headers)
  if (options.body) headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)

  const response = await fetch(url, { ...options, headers })
  if (!response.ok) {
    const messages: Record<number, string> = {
      401: 'Your session has expired. Please sign in again.',
      403: 'You do not have permission to do that.',
      409: 'An account with this email already exists.',
      503: 'The authentication service is unavailable. Try again shortly.',
    }
    throw new Error(messages[response.status] ?? `Request failed (${response.status}).`)
  }

  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

export function getProducts(token?: string | null) {
  return request<Product[]>(`${productApiUrl}/products`, {}, token)
}

export function createProduct(product: Omit<Product, 'id'>, token: string) {
  return request<Product>(
    `${productApiUrl}/products`,
    { method: 'POST', body: JSON.stringify(product) },
    token,
  )
}

export function deleteProduct(id: number, token: string) {
  return request<void>(`${productApiUrl}/products/${id}`, { method: 'DELETE' }, token)
}

export function login(email: string, password: string) {
  return request<{ token: string }>(`${authApiUrl}/login`, {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export function signup(email: string, password: string) {
  return request<User>(`${authApiUrl}/signup`, {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export function validateSession(token: string) {
  return request<User>(`${authApiUrl}/validateToken`, {}, token)
}
