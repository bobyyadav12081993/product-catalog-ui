import type { User } from '../api'
import { Icon } from './Icon'

type Props = {
  user: User | null
  onAuth: (mode: 'login' | 'signup') => void
  onSignOut: () => void
}

export function Header({ user, onAuth, onSignOut }: Props) {
  return (
    <header className="border-b border-[#eeece7] bg-[#faf9f6]">
      <div className="mx-auto flex h-[76px] max-w-[1320px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <a className="flex items-center gap-2.5" href="/" aria-label="Form and Field home">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#34483c] text-[#f6f3eb]"><Icon name="bag" size={19} /></span>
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
              <button className="rounded-full px-3 py-2 text-xs font-medium text-[#5d6259] transition hover:bg-[#efeee9]" onClick={onSignOut} type="button">Sign out</button>
            </>
          ) : (
            <>
              <button className="hidden rounded-full px-3 py-2 text-xs font-medium text-[#5d6259] transition hover:bg-[#efeee9] sm:block" onClick={() => onAuth('login')} type="button">Log in</button>
              <button className="rounded-full bg-[#34483c] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#293a30]" onClick={() => onAuth('signup')} type="button">Join us <span className="ml-1">↗</span></button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
