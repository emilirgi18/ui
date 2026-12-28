import type { TimeUnit } from './time.js'
import { parts } from './time.js'
import type { NumberFormat, XFormat, XValue } from './types.js'
import { DateText } from '../../lib/date-text.js'

const numbers = new Map<string, Intl.NumberFormat>()
const dates = new Map<string, Intl.DateTimeFormat>()

// options or a locale an engine refuses (a unit it lacks) fall back to its plain words, never a crash
function nf(locale: string, options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = locale + JSON.stringify(options)
  let f = numbers.get(key)
  if (!f) {
    try {
      f = new Intl.NumberFormat(locale, options)
    } catch {
      try {
        f = new Intl.NumberFormat(locale)
      } catch {
        f = new Intl.NumberFormat()
      }
    }
    numbers.set(key, f)
  }
  return f
}

function df(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = locale + JSON.stringify(options)
  let f = dates.get(key)
  if (!f) {
    try {
      f = new DateText(locale, options)
    } catch {
      try {
        f = new DateText(locale, { timeZone: options.timeZone })
      } catch {
        f = new DateText()
      }
    }
    dates.set(key, f)
  }
  return f
}

/** A value's words: the app's function, or `Intl.NumberFormat` with its options. */
export function numberFormatter(locale: string, format?: NumberFormat): (value: number) => string {
  if (typeof format === 'function') return format
  const f = nf(locale, format ?? {})
  return (v) => f.format(v)
}

/** An axis's words: the series' format, compact from 10,000 (10K, 1.2M), one style for the whole axis. */
export function axisFormatter(
  locale: string,
  format: NumberFormat | undefined,
  ticks: number[],
): (value: number) => string {
  if (typeof format === 'function') return format
  const big = ticks.some((t) => Math.abs(t) >= 10000)
  if (!big) return numberFormatter(locale, format)
  const { maximumSignificantDigits: _s, minimumSignificantDigits: _m, ...rest } = format ?? {}
  // the minimum too: a currency's own (2) is capped to 1 on Node ("€200.0K") and dropped in Chromium
  // ("€200K"), so a server's ticks would differ from the browser's
  const f = nf(locale, { ...rest, notation: 'compact', minimumFractionDigits: 0, maximumFractionDigits: 1 })
  return (v) => f.format(v)
}

/**
 * Hours as every engine writes them: a 2-digit hour where the locale counts 0–23 (Firefox and Node
 * disagree on "0:30" against "00:30" with `hour: 'numeric'`), a numeric hour where it counts 1–12.
 */
export function hourOptions(locale: string, timeZone: string): Intl.DateTimeFormatOptions {
  const cycle = df(locale, { hour: 'numeric', timeZone }).resolvedOptions().hourCycle
  return cycle === 'h23' || cycle === 'h24'
    ? { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }
    : { hour: 'numeric', minute: '2-digit' }
}

export function dateText(
  t: number,
  locale: string,
  timeZone: string,
  options: Intl.DateTimeFormatOptions,
): string {
  return df(locale, { ...options, timeZone }).format(t)
}

/**
 * A tick's words for its calendar step: years, months (with the year in January and on the first
 * tick), days, or times (with the date where the day changes).
 */
export function timeTickText(
  t: number,
  previous: number | undefined,
  unit: TimeUnit,
  locale: string,
  timeZone: string,
): string {
  const now = parts(t, timeZone)
  const before = previous === undefined ? undefined : parts(previous, timeZone)
  switch (unit) {
    case 'year':
      return dateText(t, locale, timeZone, { year: 'numeric' })
    case 'month':
      return dateText(
        t,
        locale,
        timeZone,
        !before || now.year !== before.year ? { month: 'short', year: 'numeric' } : { month: 'short' },
      )
    case 'week':
    case 'day':
      return dateText(
        t,
        locale,
        timeZone,
        before && now.year !== before.year
          ? { day: 'numeric', month: 'short', year: 'numeric' }
          : { day: 'numeric', month: 'short' },
      )
    default: {
      const time = dateText(t, locale, timeZone, {
        ...hourOptions(locale, timeZone),
        ...(unit === 'second' ? { second: '2-digit' } : {}),
      })
      return !before || now.day !== before.day
        ? `${dateText(t, locale, timeZone, { day: 'numeric', month: 'short' })} ${time}`
        : time
    }
  }
}

export type XKindForText = 'time' | 'number' | 'category'

/** An x value's words in the readout and the table. */
export function xFormatter(
  kind: XKindForText,
  locale: string,
  timeZone: string,
  format: XFormat | undefined,
  dateOnly: boolean,
): (value: XValue) => string {
  if (typeof format === 'function') return format
  if (kind === 'time') {
    const options = (format as Intl.DateTimeFormatOptions | undefined) ?? {
      dateStyle: 'medium',
      ...(dateOnly ? {} : { timeStyle: 'short' }),
    }
    return (v) => (typeof v === 'number' ? dateText(v, locale, timeZone, options) : String(v))
  }
  if (kind === 'number') {
    const f = nf(locale, (format as Intl.NumberFormatOptions | undefined) ?? {})
    return (v) => (typeof v === 'number' ? f.format(v) : String(v))
  }
  return (v) => String(v)
}
