import { useState, type FormEvent } from 'react'
import { Icon } from './Icon'

type Props = {
  initialMode: 'login' | 'signup'
  onClose: () => void
  onLogin: (email: string, password: string) => Promise<void>
  onSignup: (email: string, password: string) => Promise<void>
}

export function AuthModal({ initialMode, onClose, onLogin, onSignup }: Props) {
  const [mode, setMode] = useState(initialMode)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [success, setSuccess] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setSuccess('')
    try {
      if (mode === 'signup') {
        await onSignup(email, password)
        setMode('login')
        setPassword('')
        setSuccess('Account created. Sign in to start adding products.')
      } else {
        await onLogin(email, password)
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className="modal-backdrop fixed inset-0 z-40 flex items-center justify-center bg-[#20241f]/40 p-4 backdrop-blur-[3px]"
      onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}
    >
      <div className="w-full max-w-[420px] rounded-3xl bg-[#faf9f6] p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between">
          <div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#34483c] text-white"><Icon name="bag" size={18} /></span>
            <h2 className="mt-5 text-[26px] font-medium tracking-[-.05em] text-[#30352e]">{mode === 'signup' ? 'Find your place.' : 'Welcome back.'}</h2>
            <p className="mt-1 text-xs text-[#85857d]">{mode === 'signup' ? 'Create an account to add to the collection.' : 'Sign in to continue to your collection.'}</p>
          </div>
          <button className="rounded-full p-2 text-[#777870] hover:bg-[#eeece7]" aria-label="Close dialog" onClick={onClose} type="button"><Icon name="close" size={18} /></button>
        </div>
        <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-xs font-medium text-[#55584f]">Email address
            <input className="mt-2 h-11 w-full rounded-xl border border-[#e7e5de] bg-white px-3.5 text-sm outline-none transition focus:border-[#869580]" autoComplete="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <label className="block text-xs font-medium text-[#55584f]">Password
            <input className="mt-2 h-11 w-full rounded-xl border border-[#e7e5de] bg-white px-3.5 text-sm outline-none transition focus:border-[#869580]" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} type="password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} />
          </label>
          {error && <p className="text-xs text-[#a64f48]" role="alert">{error}</p>}
          {success && <p className="text-xs text-[#536b51]" role="status">{success}</p>}
          <button className="flex h-11 w-full items-center justify-center rounded-xl bg-[#34483c] text-sm font-medium text-white transition hover:bg-[#293a30] disabled:opacity-60" disabled={busy} type="submit">
            {busy ? 'One moment…' : mode === 'signup' ? 'Create account' : 'Sign in'} {!busy && <span className="ml-2"><Icon name="arrow" size={16} /></span>}
          </button>
        </form>
        <p className="mt-5 text-center text-xs text-[#85857d]">
          {mode === 'signup' ? 'Already have an account?' : 'New to Form & Field?'}{' '}
          <button
            className="font-semibold text-[#34483c] hover:underline"
            onClick={() => { setMode(mode === 'signup' ? 'login' : 'signup'); setError(''); setSuccess('') }}
            type="button"
          >{mode === 'signup' ? 'Log in' : 'Create an account'}</button>
        </p>
      </div>
    </div>
  )
}
