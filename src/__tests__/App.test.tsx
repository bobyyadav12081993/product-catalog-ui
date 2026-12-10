// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import {
  createProduct,
  deleteProduct,
  getProducts,
  login,
  signup,
  validateSession,
  type Product,
} from '../api'

vi.mock('../api', () => ({
  createProduct: vi.fn(),
  deleteProduct: vi.fn(),
  getProducts: vi.fn(),
  login: vi.fn(),
  signup: vi.fn(),
  validateSession: vi.fn(),
}))

const products: Product[] = [
  { id: 1, name: 'Ceramic mug', description: 'Handmade stoneware', price: 24, category: { name: 'Home' } },
  { id: 2, name: 'Linen notebook', description: 'Soft cover journal', price: 18, category: { name: 'Stationery' } },
]

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

beforeEach(() => {
  localStorage.clear()
  vi.mocked(getProducts).mockResolvedValue(products)
  vi.mocked(signup).mockResolvedValue({ email: 'shopper@example.com', role: 'USER' })
  vi.mocked(login).mockResolvedValue({ token: 'test-jwt' })
  vi.mocked(validateSession).mockResolvedValue({ email: 'shopper@example.com', role: 'USER' })
  vi.mocked(createProduct).mockResolvedValue({
    id: 3,
    name: 'Desk lamp',
    description: 'Warm reading light',
    price: 65,
    category: { name: 'Home' },
  })
  vi.mocked(deleteProduct).mockResolvedValue(undefined)
})

describe('Product catalog app', () => {
  it('loads products and filters by product text and category', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(await screen.findByRole('heading', { name: 'Ceramic mug' })).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Stationery' }))
    expect(screen.getByRole('heading', { name: 'Linen notebook' })).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'Ceramic mug' })).toBeNull()

    await user.click(screen.getByRole('button', { name: 'All items' }))
    await user.type(screen.getByRole('searchbox', { name: 'Search products' }), 'stoneware')
    expect(screen.getByRole('heading', { name: 'Ceramic mug' })).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'Linen notebook' })).toBeNull()
  })

  it('signs up, signs in, and submits a product with the JWT', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /Join us/ }))
    await user.type(screen.getByLabelText('Email address'), 'shopper@example.com')
    await user.type(screen.getByLabelText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: /Create account/ }))
    expect(await screen.findByText('Account created. Sign in to start adding products.')).toBeTruthy()
    expect(signup).toHaveBeenCalledWith('shopper@example.com', 'password123')

    await user.type(screen.getByLabelText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    await waitFor(() => expect(login).toHaveBeenCalledWith('shopper@example.com', 'password123'))
    await user.click(await screen.findByRole('button', { name: /Add product/ }))
    await user.type(screen.getByLabelText('Product name'), 'Desk lamp')
    await user.type(screen.getByLabelText('Description'), 'Warm reading light')
    await user.type(screen.getByLabelText('Price (USD)'), '65')
    await user.type(screen.getByLabelText('Category'), 'Home')
    await user.click(screen.getByRole('button', { name: 'Add to the collection' }))

    await waitFor(() => expect(createProduct).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Desk lamp', price: 65, category: { name: 'Home' } }),
      'test-jwt',
    ))
    expect(await screen.findByRole('heading', { name: 'Desk lamp' })).toBeTruthy()
  })

  it('shows delete controls only for admins and removes a product after confirmation', async () => {
    const user = userEvent.setup()
    vi.mocked(validateSession).mockResolvedValue({ email: 'admin@example.com', role: 'ADMIN' })
    vi.mocked(login).mockResolvedValue({ token: 'admin-jwt' })
    vi.stubGlobal('confirm', vi.fn(() => true))
    render(<App />)

    await user.click(screen.getByRole('button', { name: /Join us/ }))
    await user.type(screen.getByLabelText('Email address'), 'admin@example.com')
    await user.type(screen.getByLabelText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: /Create account/ }))
    await user.type(screen.getByLabelText('Password'), 'password123')
    await user.click(await screen.findByRole('button', { name: 'Sign in' }))

    const deleteButton = await screen.findByRole('button', { name: 'Delete Ceramic mug' })
    await user.click(deleteButton)
    await waitFor(() => expect(deleteProduct).toHaveBeenCalledWith(1, 'admin-jwt'))
    expect(screen.queryByRole('heading', { name: 'Ceramic mug' })).toBeNull()
  })
})
