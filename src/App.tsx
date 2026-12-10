import { useCallback, useState } from 'react'
import type { Product } from './api'
import { AuthModal } from './components/AuthModal'
import { CreateProductModal } from './components/CreateProductModal'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { ProductCatalog } from './components/ProductCatalog'
import { Toast } from './components/Toast'
import { useAuth } from './hooks/useAuth'
import { useProducts } from './hooks/useProducts'

function App() {
  const { token, user, signIn, signUp, signOut } = useAuth()
  const { products, loading, error, refresh, addProduct, removeProduct } = useProducts(token)
  const [authMode, setAuthMode] = useState<'login' | 'signup' | null>(null)
  const [showCreateProduct, setShowCreateProduct] = useState(false)
  const [notice, setNotice] = useState('')

  const dismissNotice = useCallback(() => setNotice(''), [])

  async function handleLogin(email: string, password: string) {
    const authenticatedUser = await signIn(email, password)
    setAuthMode(null)
    setNotice(`Welcome back, ${authenticatedUser.email}.`)
  }

  async function handleSignup(email: string, password: string) {
    await signUp(email, password)
  }

  async function handleCreateProduct(product: Omit<Product, 'id'>) {
    await addProduct(product)
    setNotice('Your product is now in the catalog.')
  }

  async function handleDeleteProduct(product: Product) {
    if (!token || !window.confirm(`Remove "${product.name}" from the catalog?`)) return

    try {
      await removeProduct(product)
      setNotice('Product removed from the catalog.')
    } catch (deleteError) {
      setNotice(deleteError instanceof Error ? deleteError.message : 'Could not delete the product.')
    }
  }

  function handleSignOut() {
    signOut()
    setNotice('You have signed out.')
  }

  return (
    <div className="min-h-screen bg-[#faf9f6] text-[#272823]">
      <Header user={user} onAuth={setAuthMode} onSignOut={handleSignOut} />
      <main>
        <Hero />
        <ProductCatalog
          products={products}
          loading={loading}
          error={error}
          user={user}
          onAdd={() => setShowCreateProduct(true)}
          onDelete={handleDeleteProduct}
          onRetry={() => void refresh()}
        />
      </main>
      <Footer />

      <Toast message={notice} onDismiss={dismissNotice} />

      {authMode && (
        <AuthModal
          initialMode={authMode}
          onClose={() => setAuthMode(null)}
          onLogin={handleLogin}
          onSignup={handleSignup}
        />
      )}
      {showCreateProduct && (
        <CreateProductModal
          onClose={() => setShowCreateProduct(false)}
          onCreate={handleCreateProduct}
        />
      )}
    </div>
  )
}

export default App
