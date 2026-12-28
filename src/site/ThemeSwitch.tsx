'use client'
import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { MoonIcon, ScreenIcon, SunIcon } from '../lib/icons.js'
import { applyTheme, isTheme, THEMES, type Theme } from './theme.js'

export type { Theme } from './theme.js'

export type ThemeSwitchLabels = { theme?: string; system?: string; light?: string; dark?: string }

export type ThemeSwitchProps = {
  /** The visitor's choice, when the app holds it. */
  value?: Theme
  /**
   * The choice to start from. Without `value` or `defaultValue` the switch starts from the
   * `data-theme` the page already has, else `system`.
   */
  defaultValue?: Theme
  /** Called with each choice, after the page shows it: the app keeps it (a cookie, storage). */
  onChange?: (theme: Theme) => void
  /**
   * Where the choice goes as a form: a URL (posted as `theme`, working before the page's script
   * runs) or a React action that receives the `FormData`. With the script the page changes first.
   * Without `action` the buttons need the script, and `onChange` keeps the choice.
   */
  action?: string | ((formData: FormData) => void | Promise<void>)
  /** For a URL action. */
  method?: 'post' | 'get'
  /** Hidden fields posted with the choice: a token, the page to return to. */
  formFields?: ReactNode
  /** A selector for the element that carries `data-theme`; `<html>` by default. */
  target?: string
  /** The icons alone, their words for screen readers only. */
  compact?: boolean
  /** Its words, for another language: the switch's name and the three themes'. */
  labels?: ThemeSwitchLabels
  /** Classes for the `<form>`, merged with its own. */
  className?: string
}

const LABELS = { theme: 'Theme', system: 'System', light: 'Light', dark: 'Dark' }
const ICONS = { system: ScreenIcon, light: SunIcon, dark: MoonIcon }

const targetOf = (selector?: string) =>
  typeof document === 'undefined'
    ? null
    : selector
      ? document.querySelector(selector)
      : document.documentElement

/**
 * System, Light and Dark: three buttons, the current one pressed. A choice shows at once
 * (`data-theme` on `<html>`), then goes to `onChange`, to `action`, or to both.
 */
export function ThemeSwitch({
  value,
  defaultValue,
  onChange,
  action,
  method = 'post',
  formFields,
  target,
  compact = false,
  labels,
  className,
}: ThemeSwitchProps) {
  const text = { ...LABELS, ...labels }
  const [picked, setPicked] = useState<Theme | undefined>(undefined)
  const shown: Theme = value ?? picked ?? defaultValue ?? 'system'

  // Nothing given: start from the theme the page already shows (from the app's cookie).
  useLayoutEffect(() => {
    if (value !== undefined || defaultValue !== undefined) return
    const now = targetOf(target)?.getAttribute('data-theme')
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads the page: the theme it was served with
    if (isTheme(now) && now !== 'system') setPicked(now)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, as the switch mounts
  }, [])

  // The app holds the choice (from storage, say): show what it holds.
  useEffect(() => {
    if (value !== undefined) applyTheme(value, targetOf(target))
  }, [value, target])

  const choose = (theme: Theme) => {
    applyTheme(theme, targetOf(target))
    if (value === undefined) setPicked(theme)
    onChange?.(theme)
  }

  const group = (
    <div
      role="group"
      aria-label={text.theme}
      data-slot="theme-switch"
      className={cn(
        // on one line a pill (half its height); with large text on a phone the buttons wrap
        'inline-flex max-w-full flex-wrap items-center gap-0.5 rounded-[calc(1.25rem+1px)] border border-line bg-surface-2 p-0.5 pointer-coarse:rounded-[calc(1.5rem+1px)]',
        !action && className,
      )}
    >
      {THEMES.map((theme) => {
        const Icon = ICONS[theme]
        return (
          <button
            key={theme}
            type={action ? 'submit' : 'button'}
            name={action ? 'theme' : undefined}
            value={action ? theme : undefined}
            aria-pressed={shown === theme}
            data-theme-value={theme}
            onClick={() => choose(theme)}
            className={cn(
              'inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full text-small font-medium text-muted transition-colors hover:text-ink pointer-coarse:h-11',
              'aria-pressed:bg-surface aria-pressed:text-ink aria-pressed:shadow-[0_1px_2px_rgb(0_0_0/0.12)] aria-pressed:ring-1 aria-pressed:ring-line',
              compact ? 'w-9 pointer-coarse:w-11' : 'px-3',
              focusRing,
            )}
          >
            <Icon className="size-4 shrink-0" />
            <span className={compact ? 'sr-only' : undefined}>{text[theme]}</span>
          </button>
        )
      })}
    </div>
  )
  if (!action) return group
  return (
    <form
      action={action}
      method={typeof action === 'string' ? method : undefined}
      data-slot="theme-form"
      className={cn('inline-flex', className)}
    >
      {formFields}
      {group}
    </form>
  )
}
