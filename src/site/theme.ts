/*
  The page's colour theme. `system` follows the device in CSS alone (tokens.css), so an app that
  renders `<html data-theme="…">` from its cookie shows the right theme before any script runs.
  Server-safe: nothing here touches the DOM until it is called.
*/

export type Theme = 'system' | 'light' | 'dark'

export const THEMES: readonly Theme[] = ['system', 'light', 'dark']

export const isTheme = (value: unknown): value is Theme => THEMES.includes(value as Theme)

/** Shows `theme` on the page: `data-theme` on `<html>`, or on `el`. */
export function applyTheme(theme: Theme, el?: Element | null) {
  const target = el ?? (typeof document === 'undefined' ? null : document.documentElement)
  if (target && isTheme(theme)) target.setAttribute('data-theme', theme)
}
