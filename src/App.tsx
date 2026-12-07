import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  createProduct,
  deleteProduct,
  getProducts,
  login,
  signup,
  validateSession,
  type Product,
  type User,
} from './api'

type IconName = 'search' | 'bag' | 'arrow' | 'plus' | 'close' | 'trash' | 'sparkle'

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  }

  switch (name) {
    case 'search':
      return <svg {...common}><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
    case 'bag':
      return <svg {...common}><path d="M5 8h14l1 12H4L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></svg>
    case 'arrow':
      return <svg {...common}><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>
    case 'plus':
      return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>
    case 'close':
      return <svg {...common}><path d="m18 6-12 12M6 6l12 12" /></svg>
    case 'trash':
      return <svg {...common}><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" /></svg>
    case 'sparkle':
      return <svg {...common}><path d="m12 3 1.6 6.4L20 11l-6.4 1.6L12 19l-1.6-6.4L4 11l6.4-1.6L12 3Z" /><path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z" /></svg>
  }
}

function ProductCard({
  product,
  index,
  canDelete,
  onDelete,
}: {
  product: Product
  index: number
  canDelete: boolean
  onDelete: (product: Product) => void
}) {
  const [imageFailed, setImageFailed] = useState(false)
  const palettes = [
    'from-[#f4e9dc] to-[#e9d8c5]',
    'from-[#e8ede7] to-[#d4dfd1]',
    'from-[#ede8f1] to-[#dcd5e6]',
    'from-[#f1e9e3] to-[#e8d7ca]',
  ]

  return (
    <article className="product-card group overflow-hidden rounded-2xl border border-[#eeece7] bg-white">
      <div className={`product-image relative flex aspect-[1.16/1] items-center justify-center overflow-hidden bg-gradient-to-br ${palettes[index % palettes.length]}`}>
        {product.imageUrl && !imageFailed ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="flex h-32 w-32 items-center justify-center rounded-full bg-white/40 text-5xl font-medium text-[#71685d]/55">
            {product.name.trim().charAt(0).toUpperCase()}
          </div>
        )}
        {product.category?.name && (
          <span className="absolute left-3 top-3 rounded-full bg-white/85 px-3 py-1 text-[11px] font-medium tracking-wide text-[#5d5a53] backdrop-blur">
            {product.category.name}
          </span>
        )}
        {canDelete && (
          <button
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#8d4a47] opacity-0 shadow-sm transition hover:bg-white group-hover:opacity-100 focus:opacity-100"
            type="button"
            aria-label={`Delete ${product.name}`}
            onClick={() => onDelete(product)}
          >
            <Icon name="trash" size={16} />
          </button>
        )}
      </div>
      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-1 text-[15px] font-semibold tracking-[-0.02em] text-[#272823]">{product.name}</h3>
          <p className="shrink-0 text-[15px] font-semibold text-[#272823]">
            {new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(product.price)}
          </p>
        </div>
        <p className="mt-2 line-clamp-2 min-h-10 text-[13px] leading-5 text-[#85857d]">
          {product.description || 'A considered addition to your everyday.'}
        </p>
      </div>
    </article>
  )
}

function App() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [catalogError, setCatalogError] = useState('')
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('All items')
  const [token, setToken] = useState(() => localStorage.getItem('catalog-token'))
  const [user, setUser] = useState<User | null>(null)
  const [authModal, setAuthModal] = useState<'login' | 'signup' | null>(null)
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [productModal, setProductModal] = useState(false)
  const [productBusy, setProductBusy] = useState(false)
  const [productError, setProductError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    getProducts(token)
      .then((items) => {
        if (active) setProducts(items)
      })
      .catch((error: unknown) => {
        if (active) setCatalogError(error instanceof Error ? error.message : 'Unable to load products.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [token])

  useEffect(() => {
    if (!token) {
      localStorage.removeItem('catalog-token')
      localStorage.removeItem('catalog-user')
      return
    }

    localStorage.setItem('catalog-token', token)
    let active = true
    validateSession(token)
      .then((validatedUser) => {
        if (active) {
          setUser(validatedUser)
          localStorage.setItem('catalog-user', JSON.stringify(validatedUser))
        }
      })
      .catch(() => {
        if (active) {
          setToken(null)
          setUser(null)
          setNotice('Your session expired. Please sign in again.')
        }
      })
    return () => { active = false }
  }, [token])

  useEffect(() => {
    if (!notice) return
    const timeout = window.setTimeout(() => setNotice(''), 3500)
    return () => window.clearTimeout(timeout)
  }, [notice])

  const categories = useMemo(
    () => ['All items', ...new Set(products.map((product) => product.category?.name).filter((name): name is string => Boolean(name)))],
    [products],
  )

  const visibleProducts = useMemo(() => {
    const searchTerm = query.trim().toLowerCase()
    return products.filter((product) => {
      const matchesCategory = activeCategory === 'All items' || product.category?.name === activeCategory
      const searchable = `${product.name} ${product.description} ${product.category?.name ?? ''}`.toLowerCase()
      return matchesCategory && (!searchTerm || searchable.includes(searchTerm))
    })
  }, [activeCategory, products, query])

  function openAuth(mode: 'login' | 'signup') {
    setAuthError('')
    setAuthPassword('')
    setAuthModal(mode)
  }

  async function handleAuthSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setAuthBusy(true)
    setAuthError('')
    try {
      if (authModal === 'signup') {
        await signup(authEmail, authPassword)
        setAuthModal('login')
        setAuthPassword('')
        setNotice('Account created. Sign in to start adding products.')
      } else {
        const { token: nextToken } = await login(authEmail, authPassword)
        const validatedUser = await validateSession(nextToken)
        setToken(nextToken)
        setUser(validatedUser)
        setAuthModal(null)
        setAuthPassword('')
        setNotice(`Welcome back, ${validatedUser.email}.`)
      }
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Something went wrong. Please try again.')
    } finally {
      setAuthBusy(false)
    }
  }

  async function handleCreateProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!token) return
    setProductBusy(true)
    setProductError('')
    const formData = new FormData(event.currentTarget)
    const price = Number(formData.get('price'))
    try {
      const created = await createProduct({
        name: String(formData.get('name')).trim(),
        description: String(formData.get('description')).trim(),
        price,
        imageUrl: String(formData.get('imageUrl')).trim() || null,
        category: String(formData.get('category')).trim()
          ? { name: String(formData.get('category')).trim() }
          : null,
      }, token)
      setProducts((current) => [...current, created])
      setProductModal(false)
      setNotice('Your product is now in the catalog.')
    } catch (error) {
      setProductError(error instanceof Error ? error.message : 'Could not create product.')
    } finally {
      setProductBusy(false)
    }
  }

  async function handleDeleteProduct(product: Product) {
    if (!token || !window.confirm(`Remove "${product.name}" from the catalog?`)) return
    try {
      await deleteProduct(product.id, token)
      setProducts((current) => current.filter((item) => item.id !== product.id))
      setNotice('Product removed from the catalog.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not delete the product.')
    }
  }

  function signOut() {
    setToken(null)
    setUser(null)
    setNotice('You have signed out.')
  }

  return (
    <div className="min-h-screen bg-[#faf9f6] text-[#272823]">
      <header className="border-b border-[#eeece7] bg-[#faf9f6]">
        <div className="mx-auto flex h-[76px] max-w-[1320px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <a className="flex items-center gap-2.5" href="/" aria-label="Form and Field home">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#34483c] text-[#f6f3eb]">
              <Icon name="bag" size={19} />
            </span>
            <span className="text-[15px] font-semibold tracking-[-0.04em]">form &amp; field</span>
          </a>
          <nav className="hidden items-center gap-8 text-[13px] font-medium text-[#777870] md:flex">
            <a className="text-[#34483c]" href="#catalog">Shop all</a>
            <a className="transition hover:text-[#34483c]" href="#about">Our point of view</a>
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            {user ? (
              <>
                <span className="hidden max-w-36 truncate text-xs text-[#777870] sm:block">{user.email}</span>
                <button className="rounded-full px-3 py-2 text-xs font-medium text-[#5d6259] transition hover:bg-[#efeee9]" onClick={signOut} type="button">Sign out</button>
              </>
            ) : (
              <>
                <button className="hidden rounded-full px-3 py-2 text-xs font-medium text-[#5d6259] transition hover:bg-[#efeee9] sm:block" onClick={() => openAuth('login')} type="button">Log in</button>
                <button className="rounded-full bg-[#34483c] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#293a30]" onClick={() => openAuth('signup')} type="button">Join us <span className="ml-1">↗</span></button>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-[1320px] gap-8 px-5 pb-12 pt-9 sm:px-8 sm:pt-12 lg:grid-cols-[1.03fr_.97fr] lg:gap-14 lg:px-12 lg:pb-[72px] lg:pt-[58px]">
          <div className="flex flex-col justify-center">
            <span className="mb-5 flex w-fit items-center gap-2 rounded-full border border-[#e7e5de] bg-white/70 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.13em] text-[#73766d]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#718c6d]" />
              Made for everyday living
            </span>
            <h1 className="max-w-[600px] text-[42px] font-medium leading-[1.04] tracking-[-.065em] text-[#2e352e] sm:text-[55px] lg:text-[64px]">
              Good things, <span className="font-serif italic text-[#70836e]">chosen</span> well.
            </h1>
            <p className="mt-5 max-w-[420px] text-[14px] leading-6 text-[#777870] sm:text-[15px]">
              Thoughtful objects for slower mornings, better workdays, and all the little moments in between.
            </p>
            <a href="#catalog" className="mt-7 flex w-fit items-center gap-2 border-b border-[#758675] pb-1.5 text-[13px] font-semibold text-[#34483c] transition hover:gap-3">
              Explore the collection <Icon name="arrow" size={16} />
            </a>
          </div>
          <div className="hero-art relative min-h-[245px] overflow-hidden rounded-[22px] bg-[#e8e8df] sm:min-h-[300px] lg:min-h-[320px]">
            <div className="hero-glow absolute -right-5 -top-20 h-72 w-72 rounded-full bg-[#f7f2e7]/70 blur-2xl" />
            <div className="hero-shelf absolute inset-x-0 bottom-0 h-[34%] bg-[#d2d0c4]" />
            <div className="hero-object hero-vase absolute bottom-[27%] left-[18%] h-[48%] w-[16%] rounded-[42%_42%_18%_18%] bg-[#8d9986] shadow-xl">
              <span className="absolute -top-7 left-1/2 h-12 w-2 -translate-x-1/2 rounded-t-full bg-[#778472]" />
            </div>
            <div className="hero-object hero-book absolute bottom-[27%] left-[37%] h-[13%] w-[24%] -rotate-2 rounded-sm bg-[#e8dccb] shadow-md" />
            <div className="hero-object absolute bottom-[39%] left-[38%] h-[12%] w-[23%] rotate-2 rounded-sm bg-[#b67f5c] shadow-md" />
            <div className="hero-object absolute bottom-[27%] right-[18%] h-[34%] w-[18%] rounded-[44%_44%_12%_12%] bg-[#d2a67f] shadow-lg">
              <span className="absolute -top-2 left-1/2 h-3 w-5 -translate-x-1/2 rounded-t-sm bg-[#b88762]" />
            </div>
            <span className="absolute bottom-5 left-5 text-[10px] font-semibold uppercase tracking-[.15em] text-[#66695f]">Objects with intention · 2025</span>
            <span className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-[#f8f6ef]/70 text-[#4c5a4c] backdrop-blur-sm"><Icon name="sparkle" size={21} /></span>
          </div>
        </section>

        <section id="catalog" className="border-t border-[#eeece7] bg-white">
          <div className="mx-auto max-w-[1320px] px-5 pb-20 pt-10 sm:px-8 sm:pt-12 lg:px-12">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[.15em] text-[#85857d]">The collection</p>
                <h2 className="text-[30px] font-medium tracking-[-.055em] text-[#30352e] sm:text-[36px]">A little more considered.</h2>
                <p className="mt-2 text-[13px] text-[#85857d]">Useful, beautiful things to make your own.</p>
              </div>
              <div className="flex w-full items-center gap-2 sm:w-auto">
                <label className="flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-full border border-[#e9e8e3] bg-[#faf9f6] px-4 sm:w-[245px] sm:flex-none">
                  <Icon name="search" size={17} />
                  <input
                    className="w-full bg-transparent text-xs text-[#34372f] outline-none placeholder:text-[#a3a39c]"
                    type="search"
                    placeholder="Search the collection"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    aria-label="Search products"
                  />
                </label>
                {user && (
                  <button
                    className="flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-[#34483c] px-4 text-xs font-medium text-white transition hover:bg-[#293a30]"
                    onClick={() => { setProductError(''); setProductModal(true) }}
                    type="button"
                  >
                    <Icon name="plus" size={16} /><span className="hidden sm:inline">Add product</span><span className="sm:hidden">Add</span>
                  </button>
                )}
              </div>
            </div>

            <div className="mt-7 flex gap-2 overflow-x-auto pb-2">
              {categories.map((category) => (
                <button
                  className={`shrink-0 rounded-full px-4 py-2 text-[11px] font-medium transition ${activeCategory === category ? 'bg-[#34483c] text-white' : 'bg-[#f5f4f0] text-[#73766d] hover:bg-[#eae9e3]'}`}
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  type="button"
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-between border-b border-[#efeee9] pb-3 text-[11px] text-[#92928b]">
              <span>{loading ? 'Finding your next favorite…' : `${visibleProducts.length} ${visibleProducts.length === 1 ? 'piece' : 'pieces'}`}</span>
              {user && <span className="hidden sm:block">Signed in · {user.role.toLowerCase()}</span>}
            </div>

            {catalogError ? (
              <div className="py-20 text-center">
                <p className="text-sm font-medium text-[#5c6158]">We couldn’t reach the catalog.</p>
                <p className="mt-2 text-xs text-[#92928b]">{catalogError}</p>
                <button className="mt-5 rounded-full border border-[#d9d9d2] px-4 py-2 text-xs font-medium" onClick={() => window.location.reload()} type="button">Try again</button>
              </div>
            ) : loading ? (
              <div className="grid grid-cols-2 gap-3 pt-5 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
                {Array.from({ length: 8 }, (_, index) => <div key={index} className="aspect-[.82/1] animate-pulse rounded-2xl bg-[#f2f1ed]" />)}
              </div>
            ) : visibleProducts.length ? (
              <div className="grid grid-cols-2 gap-3 pt-5 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
                {visibleProducts.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={index}
                    canDelete={user?.role === 'ADMIN'}
                    onDelete={handleDeleteProduct}
                  />
                ))}
              </div>
            ) : (
              <div className="py-20 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f5f4f0] text-[#777870]"><Icon name="search" size={20} /></span>
                <p className="mt-4 text-sm font-medium text-[#5c6158]">{query ? 'No matches just yet.' : 'The shelves are still being filled.'}</p>
                <p className="mt-1 text-xs text-[#92928b]">{query ? 'Try another search or browse all items.' : 'Check back soon for thoughtful finds.'}</p>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer id="about" className="border-t border-[#eeece7] bg-[#faf9f6]">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-3 px-5 py-7 text-[11px] text-[#85857d] sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
          <span className="font-semibold tracking-[-.02em] text-[#596054]">form &amp; field</span>
          <span>Thoughtful things for the everyday.</span>
          <span>© {new Date().getFullYear()} Form &amp; Field</span>
        </div>
      </footer>

      {notice && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#34483c] px-5 py-3 text-xs font-medium text-white shadow-xl" role="status">
          {notice}
        </div>
      )}

      {authModal && (
        <div className="modal-backdrop fixed inset-0 z-40 flex items-center justify-center bg-[#20241f]/40 p-4 backdrop-blur-[3px]" onMouseDown={(event) => { if (event.target === event.currentTarget) setAuthModal(null) }}>
          <div className="w-full max-w-[420px] rounded-3xl bg-[#faf9f6] p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between">
              <div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#34483c] text-white"><Icon name="bag" size={18} /></span>
                <h2 className="mt-5 text-[26px] font-medium tracking-[-.05em] text-[#30352e]">{authModal === 'signup' ? 'Find your place.' : 'Welcome back.'}</h2>
                <p className="mt-1 text-xs text-[#85857d]">{authModal === 'signup' ? 'Create an account to add to the collection.' : 'Sign in to continue to your collection.'}</p>
              </div>
              <button className="rounded-full p-2 text-[#777870] hover:bg-[#eeece7]" aria-label="Close dialog" onClick={() => setAuthModal(null)} type="button"><Icon name="close" size={18} /></button>
            </div>
            <form className="mt-7 space-y-4" onSubmit={handleAuthSubmit}>
              <label className="block text-xs font-medium text-[#55584f]">Email address
                <input className="mt-2 h-11 w-full rounded-xl border border-[#e7e5de] bg-white px-3.5 text-sm outline-none transition focus:border-[#869580]" autoComplete="email" type="email" required value={authEmail} onChange={(event) => setAuthEmail(event.target.value)} />
              </label>
              <label className="block text-xs font-medium text-[#55584f]">Password
                <input className="mt-2 h-11 w-full rounded-xl border border-[#e7e5de] bg-white px-3.5 text-sm outline-none transition focus:border-[#869580]" autoComplete={authModal === 'signup' ? 'new-password' : 'current-password'} type="password" minLength={8} required value={authPassword} onChange={(event) => setAuthPassword(event.target.value)} />
              </label>
              {authError && <p className="text-xs text-[#a64f48]" role="alert">{authError}</p>}
              <button className="flex h-11 w-full items-center justify-center rounded-xl bg-[#34483c] text-sm font-medium text-white transition hover:bg-[#293a30] disabled:opacity-60" disabled={authBusy} type="submit">
                {authBusy ? 'One moment…' : authModal === 'signup' ? 'Create account' : 'Sign in'} {!authBusy && <span className="ml-2"><Icon name="arrow" size={16} /></span>}
              </button>
            </form>
            <p className="mt-5 text-center text-xs text-[#85857d]">
              {authModal === 'signup' ? 'Already have an account?' : 'New to Form & Field?'}{' '}
              <button className="font-semibold text-[#34483c] hover:underline" onClick={() => openAuth(authModal === 'signup' ? 'login' : 'signup')} type="button">
                {authModal === 'signup' ? 'Log in' : 'Create an account'}
              </button>
            </p>
          </div>
        </div>
      )}

      {productModal && (
        <div className="modal-backdrop fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-[#20241f]/40 p-4 backdrop-blur-[3px]" onMouseDown={(event) => { if (event.target === event.currentTarget) setProductModal(false) }}>
          <div className="my-auto w-full max-w-[480px] rounded-3xl bg-[#faf9f6] p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between">
              <div><p className="text-[10px] font-semibold uppercase tracking-[.14em] text-[#85857d]">Your contribution</p><h2 className="mt-1 text-[25px] font-medium tracking-[-.05em]">Add a product</h2></div>
              <button className="rounded-full p-2 text-[#777870] hover:bg-[#eeece7]" aria-label="Close dialog" onClick={() => setProductModal(false)} type="button"><Icon name="close" size={18} /></button>
            </div>
            <form className="mt-6 space-y-3.5" onSubmit={handleCreateProduct}>
              <label className="block text-xs font-medium text-[#55584f]">Product name
                <input className="form-input" name="name" required maxLength={100} />
              </label>
              <label className="block text-xs font-medium text-[#55584f]">Description
                <textarea className="form-input min-h-[82px] resize-y py-3" name="description" rows={3} required maxLength={500} />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs font-medium text-[#55584f]">Price (USD)
                  <input className="form-input" name="price" type="number" min="0.01" step="0.01" required />
                </label>
                <label className="block text-xs font-medium text-[#55584f]">Category
                  <input className="form-input" name="category" maxLength={50} placeholder="e.g. Home" />
                </label>
              </div>
              <label className="block text-xs font-medium text-[#55584f]">Image URL <span className="font-normal text-[#a3a39c]">(optional)</span>
                <input className="form-input" name="imageUrl" type="url" />
              </label>
              {productError && <p className="text-xs text-[#a64f48]" role="alert">{productError}</p>}
              <button className="mt-2 flex h-11 w-full items-center justify-center rounded-xl bg-[#34483c] text-sm font-medium text-white transition hover:bg-[#293a30] disabled:opacity-60" disabled={productBusy} type="submit">{productBusy ? 'Adding…' : 'Add to the collection'}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
