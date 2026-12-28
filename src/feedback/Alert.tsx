import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../lib/cn.js'
import { ToneIcon, type Tone } from './tone.js'

const TONE: Record<Tone, string> = {
  neutral: 'border-line bg-surface-2',
  info: 'border-info/35 bg-info/8',
  success: 'border-success/35 bg-success/8',
  warning: 'border-warning/40 bg-warning/8',
  danger: 'border-danger/35 bg-danger/8',
}

export type AlertProps = Omit<ComponentProps<'div'>, 'title'> & {
  /** The colour and the icon: neutral, info (the default), success, warning or danger. */
  tone?: Tone
  /** A short first line above the text. */
  title?: ReactNode
  /**
   * Announce it when it appears (role="alert" for danger, "status" otherwise). Leave off for a message
   * that is there when the page loads.
   */
  live?: boolean
  /** An action or two under the text. */
  actions?: ReactNode
}

/** A message in the page: a notice, a warning, the result of a form. */
export function Alert({ tone = 'info', title, live, actions, className, children, ...props }: AlertProps) {
  return (
    <div
      data-slot="alert"
      data-tone={tone}
      role={live ? (tone === 'danger' ? 'alert' : 'status') : undefined}
      className={cn('flex gap-3 rounded-box border p-4 text-ink', TONE[tone], className)}
      {...props}
    >
      <ToneIcon tone={tone} className="mt-[3px]" />
      <div className="min-w-0 flex-1">
        {title ? <p className="text-body font-medium">{title}</p> : null}
        {children ? (
          <div data-prose-text="" className={cn('text-body', title && 'mt-0.5 text-muted')}>
            {children}
          </div>
        ) : null}
        {actions ? <div className="mt-3 flex flex-wrap gap-3">{actions}</div> : null}
      </div>
    </div>
  )
}
