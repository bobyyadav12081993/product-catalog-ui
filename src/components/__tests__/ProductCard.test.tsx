// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ProductCard } from '../ProductCard'
import type { Product } from '../../api'

const product: Product = {
  id: 1,
  name: 'Ceramic mug',
  description: 'A handmade stoneware mug.',
  price: 24,
  category: { name: 'Home' },
}

afterEach(cleanup)

describe('ProductCard', () => {
  it('shows product details and only exposes deletion when permitted', () => {
    const onDelete = vi.fn()
    const { rerender } = render(<ProductCard product={product} index={0} canDelete={false} onDelete={onDelete} />)

    expect(screen.getByRole('heading', { name: 'Ceramic mug' })).toBeTruthy()
    expect(screen.getByText('Home')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Delete Ceramic mug' })).toBeNull()

    rerender(<ProductCard product={product} index={0} canDelete onDelete={onDelete} />)
    fireEvent.click(screen.getByRole('button', { name: 'Delete Ceramic mug' }))

    expect(onDelete).toHaveBeenCalledWith(product)
  })

  it('falls back to an initial when the product image fails to load', () => {
    render(<ProductCard product={{ ...product, imageUrl: 'https://example.com/mug.png' }} index={0} canDelete={false} onDelete={vi.fn()} />)
    fireEvent.error(screen.getByRole('img', { name: 'Ceramic mug' }))

    expect(screen.getAllByText('C')).toHaveLength(1)
  })
})
