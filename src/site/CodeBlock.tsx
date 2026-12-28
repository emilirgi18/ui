'use client'
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from '../foundations/Button.js'
import { buttonVariants } from '../foundations/buttonStyles.js'
import { cn } from '../lib/cn.js'
import { copyText } from '../lib/copy.js'
import { useHydrated } from '../lib/hydrated.js'

export type CodeBlockLabels = {
  copy?: string
  copied?: string
  failed?: string
  /** The scrolling area's name when it has no `title`; by default "{language} code" or "Code". */
  region?: string
}

export type CodeBlockProps = {
  /** The code as plain text. */
  code?: string
  /**
   * The inside of `<code>` as HTML from the app's own highlighter (Shiki with `structure: 'inline'`,
   * Prism), made at build time from the app's own code. Never HTML a visitor wrote.
   */
  html?: string
  /** Shown in the header, and set as `data-language`. */
  language?: string
  /** A file name or a few words, in the header; it names the block (`aria-labelledby`). */
  title?: ReactNode
  /** Wrap long lines instead of scrolling sideways. */
  wrap?: boolean
  /** Its words, for another language: the copy button, its answers and the code's region name. */
  labels?: CodeBlockLabels
  /** Classes for the `<figure>`, merged with its own. */
  className?: string
}

const COPIED_FOR = 2000

/**
 * A block of code with its file name, language and a Copy button. The code scrolls sideways inside
 * its box (or wraps with `wrap`); when it overflows, the box takes focus so arrow keys scroll it.
 * Copy appears once the page runs, in a place held for it before then, and copies `code` (or the text
 * the `html` shows). Highlighting is the app's: Shiki's light and dark colours follow the page.
 */
export function CodeBlock({ code, html, language, title, wrap = false, labels, className }: CodeBlockProps) {
  const hydrated = useHydrated()
  const pre = useRef<HTMLPreElement>(null)
  const [overflows, setOverflows] = useState(false)
  const [result, setResult] = useState<'copied' | 'failed' | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const titleId = useId()

  useLayoutEffect(() => {
    const el = pre.current
    if (!el) return
    const measure = () =>
      setOverflows(el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [code, html, wrap])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const copy = async () => {
    const ok = await copyText(code ?? pre.current?.textContent ?? '')
    setResult(ok ? 'copied' : 'failed')
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setResult(null), COPIED_FOR)
  }

  const copyLabel = labels?.copy ?? 'Copy'
  const look = { variant: 'ghost', size: 'sm' } as const
  const regionName = labels?.region ?? (language ? `${language} code` : 'Code')
  return (
    <figure
      data-slot="code-block"
      data-language={language}
      aria-labelledby={title ? titleId : undefined}
      className={cn('min-w-0 overflow-hidden rounded-box border border-line bg-surface-2', className)}
    >
      <div className="flex min-h-12 items-center gap-3 border-b border-line py-1.5 pr-1.5 pl-4">
        <span className="flex min-w-0 items-baseline gap-3">
          {title ? (
            <span id={titleId} className="min-w-0 truncate font-mono text-small text-ink">
              {title}
            </span>
          ) : null}
          {language ? (
            <span className="shrink-0 text-label font-medium tracking-wide text-muted uppercase">
              {language}
            </span>
          ) : null}
        </span>
        <span className="ml-auto shrink-0">
          {hydrated ? (
            <Button {...look} onPress={copy}>
              {result === 'copied' ? (labels?.copied ?? 'Copied') : copyLabel}
            </Button>
          ) : (
            // the button's place, held so nothing moves when it comes
            <span aria-hidden="true" className={cn(buttonVariants(look), 'invisible')}>
              {copyLabel}
            </span>
          )}
        </span>
      </div>
      <pre
        ref={pre}
        data-wrap={wrap || undefined}
        {...(overflows
          ? {
              tabIndex: 0,
              role: 'region',
              ...(title ? { 'aria-labelledby': titleId } : { 'aria-label': regionName }),
            }
          : {})}
        className={cn(
          'overflow-x-auto rounded-none bg-transparent p-4 font-mono text-small leading-relaxed text-ink [tab-size:2]',
          wrap ? 'whitespace-pre-wrap [overflow-wrap:anywhere]' : 'whitespace-pre',
          'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus focus-visible:outline-solid',
        )}
      >
        {html !== undefined ? <code dangerouslySetInnerHTML={{ __html: html }} /> : <code>{code}</code>}
      </pre>
      <span role="status" className="sr-only">
        {result === 'copied'
          ? (labels?.copied ?? 'Copied')
          : result === 'failed'
            ? (labels?.failed ?? 'Could not copy')
            : ''}
      </span>
    </figure>
  )
}
