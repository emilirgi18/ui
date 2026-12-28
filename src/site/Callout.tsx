import type { ComponentProps, ReactNode } from 'react'
import { ToneIcon, type Tone } from '../feedback/tone.js'
import { cn } from '../lib/cn.js'

export type CalloutTone = 'note' | 'tip' | 'warning' | 'danger'

const LOOK: Record<CalloutTone, { tone: Tone; box: string; title: string }> = {
  note: { tone: 'info', box: 'border-info/35 bg-info/8', title: 'Note' },
  tip: { tone: 'success', box: 'border-success/35 bg-success/8', title: 'Tip' },
  warning: { tone: 'warning', box: 'border-warning/40 bg-warning/8', title: 'Warning' },
  danger: { tone: 'danger', box: 'border-danger/35 bg-danger/8', title: 'Important' },
}

export type CalloutProps = Omit<ComponentProps<'aside'>, 'title'> & {
  /** `note` (the default), `tip`, `warning` or `danger`. The icon and the title say which. */
  tone?: CalloutTone
  /** The words above the text; by default "Note", "Tip", "Warning" or "Important". */
  title?: ReactNode
}

/**
 * A note set apart in a doc or a help article: a tip, a warning, something important. It is there
 * when the page loads, so it is not announced; `role="note"` keeps it out of the page's landmarks.
 * Inside Prose, the alerts a Markdown tool writes for `> [!NOTE]` look the same. Server-safe.
 */
export function Callout({ tone = 'note', title, className, children, ...props }: CalloutProps) {
  const look = LOOK[tone]
  return (
    <aside
      role="note"
      data-slot="callout"
      data-tone={tone}
      className={cn('flex gap-3 rounded-box border p-4 text-ink', look.box, className)}
      {...props}
    >
      <ToneIcon tone={look.tone} className="mt-[3px]" />
      <div className="min-w-0 flex-1">
        <p className="text-body font-medium">{title ?? look.title}</p>
        {children ? (
          <div data-prose-text="" className="mt-1 text-body [&>*+*]:mt-3">
            {children}
          </div>
        ) : null}
      </div>
    </aside>
  )
}
