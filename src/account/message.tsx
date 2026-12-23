import type { ReactNode } from 'react'
import { cn } from '../lib/cn.js'

/** The app's answer for a whole form: a status, or an alert when `tone` is `danger`. Server-safe. */
export function FormMessage({ message, tone }: { message?: ReactNode; tone?: 'success' | 'danger' }) {
  const failed = tone === 'danger' && message != null && message !== ''
  return (
    <p
      role={failed ? 'alert' : 'status'}
      data-slot="form-message"
      className={cn('text-small font-medium empty:sr-only', failed ? 'text-danger' : 'text-success')}
    >
      {message}
    </p>
  )
}
