import { useState, type FormEvent } from 'react'
import type { Product } from '../api'
import { Icon } from './Icon'

type Props = {
  onClose: () => void
  onCreate: (product: Omit<Product, 'id'>) => Promise<void>
}

export function CreateProductModal({ onClose, onCreate }: Props) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const formData = new FormData(event.currentTarget)
    const categoryName = String(formData.get('category')).trim()
    try {
      await onCreate({
        name: String(formData.get('name')).trim(),
        description: String(formData.get('description')).trim(),
        price: Number(formData.get('price')),
        imageUrl: String(formData.get('imageUrl')).trim() || null,
        category: categoryName ? { name: categoryName } : null,
      })
      onClose()
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Could not create product.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className="modal-backdrop fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-[#20241f]/40 p-4 backdrop-blur-[3px]"
      onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}
    >
      <div className="my-auto w-full max-w-[480px] rounded-3xl bg-[#faf9f6] p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between">
          <div><p className="text-[10px] font-semibold uppercase tracking-[.14em] text-[#85857d]">Your contribution</p><h2 className="mt-1 text-[25px] font-medium tracking-[-.05em]">Add a product</h2></div>
          <button className="rounded-full p-2 text-[#777870] hover:bg-[#eeece7]" aria-label="Close dialog" onClick={onClose} type="button"><Icon name="close" size={18} /></button>
        </div>
        <form className="mt-6 space-y-3.5" onSubmit={handleSubmit}>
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
          {error && <p className="text-xs text-[#a64f48]" role="alert">{error}</p>}
          <button className="mt-2 flex h-11 w-full items-center justify-center rounded-xl bg-[#34483c] text-sm font-medium text-white transition hover:bg-[#293a30] disabled:opacity-60" disabled={busy} type="submit">{busy ? 'Adding…' : 'Add to the collection'}</button>
        </form>
      </div>
    </div>
  )
}
