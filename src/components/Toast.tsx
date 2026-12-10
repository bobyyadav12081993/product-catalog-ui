import { useEffect } from 'react'

export function Toast({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  useEffect(() => {
    if (!message) return
    const timeout = window.setTimeout(onDismiss, 3500)
    return () => window.clearTimeout(timeout)
  }, [message, onDismiss])

  if (!message) return null

  return (
    <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#34483c] px-5 py-3 text-xs font-medium text-white shadow-xl" role="status">
      {message}
    </div>
  )
}
