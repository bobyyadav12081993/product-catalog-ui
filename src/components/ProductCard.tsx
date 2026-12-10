import { useState } from 'react'
import type { Product } from '../api'
import { Icon } from './Icon'

const palettes = [
  'from-[#f4e9dc] to-[#e9d8c5]',
  'from-[#e8ede7] to-[#d4dfd1]',
  'from-[#ede8f1] to-[#dcd5e6]',
  'from-[#f1e9e3] to-[#e8d7ca]',
]

type Props = {
  product: Product
  index: number
  canDelete: boolean
  onDelete: (product: Product) => void
}

export function ProductCard({ product, index, canDelete, onDelete }: Props) {
  const [imageFailed, setImageFailed] = useState(false)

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
          <span className="absolute left-3 top-3 rounded-full bg-white/85 px-3 py-1 text-[11px] font-medium tracking-wide text-[#5d5a53] backdrop-blur">{product.category.name}</span>
        )}
        {canDelete && (
          <button
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#8d4a47] opacity-0 shadow-sm transition hover:bg-white group-hover:opacity-100 focus:opacity-100"
            type="button"
            aria-label={`Delete ${product.name}`}
            onClick={() => onDelete(product)}
          ><Icon name="trash" size={16} /></button>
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
