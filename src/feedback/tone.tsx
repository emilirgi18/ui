import { cn } from '../lib/cn.js'

export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

const COLOUR: Record<Tone, string> = {
  neutral: 'text-muted',
  info: 'text-info',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
}

/** The small status glyph for a tone. Decorative: the words say what happened. */
export function ToneIcon({ tone, className }: { tone: Tone; className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className={cn('size-5 shrink-0', COLOUR[tone], className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {tone === 'success' ? (
        <>
          <circle cx="10" cy="10" r="7.5" />
          <path d="M6.75 10.25 9 12.5l4.25-4.75" />
        </>
      ) : tone === 'warning' ? (
        <>
          <path d="M10 3 17.5 16.5h-15Z" />
          <path d="M10 8.5v3.5M10 14.25v.01" />
        </>
      ) : tone === 'danger' ? (
        <>
          <circle cx="10" cy="10" r="7.5" />
          <path d="M10 6.25v4.5M10 13.5v.01" />
        </>
      ) : (
        <>
          <circle cx="10" cy="10" r="7.5" />
          <path d="M10 9.25v4.5M10 6.5v.01" />
        </>
      )}
    </svg>
  )
}
