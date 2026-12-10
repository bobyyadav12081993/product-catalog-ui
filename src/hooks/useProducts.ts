import { useCallback, useEffect, useState } from 'react'
import { createProduct, deleteProduct, getProducts, type Product } from '../api'

export function useProducts(token: string | null) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadProducts = useCallback(() => getProducts(token), [token])

  useEffect(() => {
    let active = true
    loadProducts()
      .then((loadedProducts) => {
        if (active) {
          setProducts(loadedProducts)
          setError('')
        }
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Unable to load products.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [loadProducts])

  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setProducts(await loadProducts())
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to load products.')
    } finally {
      setLoading(false)
    }
  }, [loadProducts])

  const addProduct = async (product: Omit<Product, 'id'>) => {
    if (!token) throw new Error('Sign in before adding a product.')
    const createdProduct = await createProduct(product, token)
    setProducts((current) => [...current, createdProduct])
    return createdProduct
  }

  const removeProduct = async (product: Product) => {
    if (!token) throw new Error('Sign in before deleting a product.')
    await deleteProduct(product.id, token)
    setProducts((current) => current.filter(({ id }) => id !== product.id))
  }

  return { products, loading, error, refresh, addProduct, removeProduct }
}
