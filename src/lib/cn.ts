import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/** The package's own theme names, so tailwind-merge tells `text-h2` (a size) from `text-muted` (a colour). */
export const THEME_NAMES = {
  text: ['label', 'small', 'body', 'lead', 'h3', 'h2', 'h1', 'hero', 'mega'],
  color: [
    'bg',
    'surface',
    'surface-2',
    'ink',
    'muted',
    'line',
    'line-strong',
    'action',
    'action-ink',
    'focus',
    'tile',
    'tile-ink',
    'scrim',
    'danger',
    'danger-ink',
    'success',
    'success-ink',
    'warning',
    'warning-ink',
    'info',
    'info-ink',
  ],
  radius: ['control', 'box', 'panel'],
  shadow: ['overlay', 'raised'],
  tracking: ['display', 'display-xl'],
  ease: ['ui', 'enter'],
}

const merge = extendTailwindMerge({ extend: { theme: THEME_NAMES } })

/** Joins class names; the last utility of a group wins (`cn('text-body', big && 'text-h2')`). */
export function cn(...inputs: ClassValue[]) {
  return merge(clsx(inputs))
}
