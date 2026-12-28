import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { fill } from '../lib/fill.js'

/** `{value}`, `{count}` and `{source}` are filled in; `one` and `other` follow the count. */
export type RatingLabels = {
  sentence?: { one: string; other: string }
}

export type RatingProps = {
  /** From 0 to 5; the stars show it to the nearest half, the words exactly (one decimal). */
  value: number
  /** How many reviews the value comes from. Required: a score without it says nothing. */
  count: number
  /** Where the reviews are: "Google", "Trustpilot", "our customers". Required for the same reason. */
  source: string
  /** Links the words to the reviews. */
  href?: string
  /** `sm` (in a card): the stars and "4.6 (128)", the whole sentence for screen readers. */
  size?: 'md' | 'sm'
  /** For the numbers. */
  locale?: string
  /** How the score is read out, for another language. */
  labels?: RatingLabels
  /** Classes for its root, merged with its own. */
  className?: string
}

const SENTENCE = {
  one: '{value} out of 5 from {count} review on {source}',
  other: '{value} out of 5 from {count} reviews on {source}',
}

// a five-pointed star on a 24 grid, and its left half (the lowest inner point sits on the middle line)
const STAR = 'M12 2l2.65 6.36 6.86.55-5.23 4.48 1.6 6.7L12 16.5l-5.88 3.59 1.6-6.7-5.23-4.48 6.86-.55Z'
const HALF = 'M12 2 9.35 8.36l-6.86.55 5.23 4.48-1.6 6.7L12 16.5Z'

/** One star, drawn by class so a strict style policy needs nothing: full, half or empty. */
function Star({ fill, className }: { fill: 'full' | 'half' | 'empty'; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" data-fill={fill} className={cn('shrink-0', className)}>
      <path d={STAR} className={fill === 'full' ? 'fill-ink' : 'fill-line-strong'} />
      {fill === 'half' ? <path d={HALF} className="fill-ink" /> : null}
    </svg>
  )
}

/** The five stars for a value, to the nearest half. */
export function starFills(value: number): ('full' | 'half' | 'empty')[] {
  const halves = Math.round(Math.min(5, Math.max(0, value)) * 2)
  return [0, 1, 2, 3, 4].map((i) => (halves >= i * 2 + 2 ? 'full' : halves === i * 2 + 1 ? 'half' : 'empty'))
}

/**
 * A review score with what it rests on: "4.6 out of 5 from 128 reviews on Google". The count and the
 * source are required, so a bare row of stars can't be published. The stars are hidden from screen
 * readers; the words carry it. Server-safe.
 */
export function Rating({ value, count, source, href, size = 'md', locale, labels, className }: RatingProps) {
  const score = Math.min(5, Math.max(0, value))
  const shown = new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(
    score,
  )
  const counted = new Intl.NumberFormat(locale).format(count)
  const forms = labels?.sentence ?? SENTENCE
  const sentence = fill(new Intl.PluralRules(locale).select(count) === 'one' ? forms.one : forms.other, {
    value: shown,
    count: counted,
    source,
  })
  const small = size === 'sm'
  const words = small ? (
    <>
      <span aria-hidden="true" className="tabular-nums">
        {shown} ({counted})
      </span>
      <span className="sr-only">{sentence}</span>
    </>
  ) : (
    sentence
  )
  return (
    <p
      data-slot="rating"
      data-size={size}
      className={cn(
        'flex flex-wrap items-center gap-x-2 gap-y-1',
        small ? 'text-small text-muted' : 'text-body text-ink',
        className,
      )}
    >
      {/* wraps only when a card is narrower than five stars, as with large text on a small phone */}
      <span className="flex flex-wrap gap-0.5">
        {starFills(score).map((fill, i) => (
          <Star key={i} fill={fill} className={small ? 'size-4' : 'size-5'} />
        ))}
      </span>
      {href ? (
        <a href={href} className={cn('link-underline rounded-[2px]', focusRing)}>
          {words}
        </a>
      ) : (
        <span>{words}</span>
      )}
    </p>
  )
}
