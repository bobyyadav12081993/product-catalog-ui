import { useMemo, useState } from 'react'
import type { Product, User } from '../api'
import { Icon } from './Icon'
import { ProductCard } from './ProductCard'

type Props = {
  products: Product[]
  loading: boolean
  error: string
  user: User | null
  onAdd: () => void
  onDelete: (product: Product) => void
  onRetry: () => void
}

export function ProductCatalog({ products, loading, error, user, onAdd, onDelete, onRetry }: Props) {
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('All items')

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

  return (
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
              <input className="w-full bg-transparent text-xs text-[#34372f] outline-none placeholder:text-[#a3a39c]" type="search" placeholder="Search the collection" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search products" />
            </label>
            {user && (
              <button className="flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-[#34483c] px-4 text-xs font-medium text-white transition hover:bg-[#293a30]" onClick={onAdd} type="button">
                <Icon name="plus" size={16} /><span className="hidden sm:inline">Add product</span><span className="sm:hidden">Add</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-7 flex gap-2 overflow-x-auto pb-2">
          {categories.map((category) => (
            <button className={`shrink-0 rounded-full px-4 py-2 text-[11px] font-medium transition ${activeCategory === category ? 'bg-[#34483c] text-white' : 'bg-[#f5f4f0] text-[#73766d] hover:bg-[#eae9e3]'}`} key={category} onClick={() => setActiveCategory(category)} type="button">
              {category}
            </button>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between border-b border-[#efeee9] pb-3 text-[11px] text-[#92928b]">
          <span>{loading ? 'Finding your next favorite…' : `${visibleProducts.length} ${visibleProducts.length === 1 ? 'piece' : 'pieces'}`}</span>
          {user && <span className="hidden sm:block">Signed in · {user.role.toLowerCase()}</span>}
        </div>

        {error ? (
          <div className="py-20 text-center">
            <p className="text-sm font-medium text-[#5c6158]">We couldn’t reach the catalog.</p>
            <p className="mt-2 text-xs text-[#92928b]">{error}</p>
            <button className="mt-5 rounded-full border border-[#d9d9d2] px-4 py-2 text-xs font-medium" onClick={onRetry} type="button">Try again</button>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-2 gap-3 pt-5 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {Array.from({ length: 8 }, (_, index) => <div key={index} className="aspect-[.82/1] animate-pulse rounded-2xl bg-[#f2f1ed]" />)}
          </div>
        ) : visibleProducts.length ? (
          <div className="grid grid-cols-2 gap-3 pt-5 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {visibleProducts.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} canDelete={user?.role === 'ADMIN'} onDelete={onDelete} />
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
  )
}
