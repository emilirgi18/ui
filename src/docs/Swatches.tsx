import { THEME_NAMES } from '../lib/cn.js'

const GROUNDS = ['bg', 'surface'] as const
const TEXT = ['ink', 'muted', 'action', 'danger', 'success', 'warning', 'info'] as const

/** Every role colour as a swatch, with its variable name. */
export function Swatches() {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {THEME_NAMES.color.map((role) => (
        <li key={role} className="overflow-hidden rounded-box border border-line bg-surface">
          <div className="h-14 border-b border-line" style={{ background: `var(--color-${role})` }} />
          <p className="px-3 py-2 font-mono text-small text-ink">--color-{role}</p>
        </li>
      ))}
    </ul>
  )
}

/** Text roles on both grounds: what the contrast check measures, drawn. */
export function TextOnGrounds() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {GROUNDS.map((ground) => (
        <div
          key={ground}
          className="rounded-box border border-line p-5"
          style={{ background: `var(--color-${ground})` }}
        >
          <p className="mb-3 text-label font-medium text-muted">on {ground}</p>
          <ul className="space-y-1">
            {TEXT.map((role) => (
              <li key={role} className="text-body" style={{ color: `var(--color-${role})` }}>
                {role}: the quick brown fox
              </li>
            ))}
          </ul>
          <div className="mt-4 flex gap-2">
            <span className="rounded-control bg-action px-3 py-1.5 text-small font-medium text-action-ink">
              action-ink
            </span>
            <span className="rounded-control border border-line-strong px-3 py-1.5 text-small text-ink">
              line-strong
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}

/** The type scale. */
export function TypeScale() {
  return (
    <ul className="space-y-3">
      {THEME_NAMES.text.map((size) => (
        <li key={size} className="flex items-baseline gap-4">
          <span className="w-14 shrink-0 font-mono text-label text-muted">{size}</span>
          <span
            className={`text-${size} truncate text-ink`}
            style={{ fontSize: `var(--text-${size})`, lineHeight: `var(--text-${size}--line-height)` }}
          >
            Build it once
          </span>
        </li>
      ))}
    </ul>
  )
}
