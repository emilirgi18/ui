'use client'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'

export type OnThisPageItem = {
  /** The heading's `id` in the page (the site's Markdown tool writes it). */
  id: string
  label: ReactNode
  /** 3 indents the item under the one before. */
  level?: 2 | 3
}

export type OnThisPageProps = {
  /** The page's headings, in order: each a label, its id, and level 3 for a sub-heading. */
  items: OnThisPageItem[]
  /** The list's visible name, and the fold's button on phones. */
  label?: string
  /** A prefix for the labels' ids. */
  id?: string
  /** Classes for its root, merged with its own. */
  className?: string
}

/** A pressed link: marked at once, and held until the reader scrolls on from where its jump landed. */
type Press = { id: string; landed: number | null; timer: number }

/** The jump has landed once the page has been still for 150ms (a smooth scroll takes many frames). */
function awaitLanding(press: Press) {
  window.clearTimeout(press.timer)
  press.timer = window.setTimeout(() => {
    press.landed = window.scrollY
  }, 150)
}

/** The top of the reading line: under the header, a quarter down what's left of the screen. */
function readingLine() {
  const style = getComputedStyle(document.documentElement)
  const top =
    (parseFloat(style.getPropertyValue('--nav')) || 0) +
    (parseFloat(style.getPropertyValue('--announce')) || 0)
  return top + (window.innerHeight - top) / 4
}

/**
 * Links to the headings of a long page. From 1024px a sticky column beside the text; below that,
 * folded above the text in a native `<details>`. The links work without script; with it, the
 * section being read is marked (`aria-current`). The page puts it on the right of the text, on
 * columns 10 to 12.
 */
export function OnThisPage({
  items,
  label = 'On this page',
  id = 'on-this-page',
  className,
}: OnThisPageProps) {
  const [current, setCurrent] = useState<string | null>(null)
  const pressed = useRef<Press | null>(null)
  const ids = items.map((item) => item.id).join('\n')

  useEffect(() => {
    const headings = ids
      .split('\n')
      .map((headingId) => document.getElementById(headingId))
      .filter((heading): heading is HTMLElement => heading !== null)
    if (!headings.length) return
    let frame = 0
    const mark = () => {
      frame = 0
      const press = pressed.current
      if (press) {
        if (press.landed === null || Math.abs(window.scrollY - press.landed) < 24) return
        pressed.current = null
      }
      // at the page's end the last heading may never reach the line
      const root = document.documentElement
      if (window.innerHeight + window.scrollY >= root.scrollHeight - 2) {
        setCurrent(headings[headings.length - 1]?.id ?? null)
        return
      }
      const line = readingLine()
      let found: string | null = null
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= line) found = heading.id
        else break
      }
      setCurrent(found)
    }
    const schedule = () => {
      const press = pressed.current
      if (press && press.landed === null) awaitLanding(press)
      if (!frame) frame = requestAnimationFrame(mark)
    }
    mark()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(pressed.current?.timer)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [ids])

  const press = (itemId: string) => {
    window.clearTimeout(pressed.current?.timer)
    const next: Press = { id: itemId, landed: null, timer: 0 }
    pressed.current = next
    awaitLanding(next)
    setCurrent(itemId)
  }

  const list = (
    <ul className="flex flex-col border-l border-line">
      {items.map((item) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            aria-current={current === item.id ? 'true' : undefined}
            onClick={() => press(item.id)}
            className={cn(
              '-ml-px flex min-h-9 items-center border-l-2 border-transparent py-1.5 pr-2 text-small text-pretty text-muted pointer-coarse:min-h-11',
              'hover:text-ink aria-[current=true]:border-action aria-[current=true]:font-medium aria-[current=true]:text-ink',
              item.level === 3 ? 'pl-8' : 'pl-4',
              focusRing,
            )}
          >
            {item.label}
          </a>
        </li>
      ))}
    </ul>
  )

  return (
    <div
      data-slot="on-this-page"
      className={cn('lg:sticky lg:top-[calc(var(--nav,72px)+var(--announce,0px)+1.5rem)]', className)}
    >
      {/* phones and tablets: folded above the text */}
      <details className="group rounded-box border border-line lg:hidden">
        <summary
          className={cn(
            'flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-box px-4 text-small font-medium text-ink [&::-webkit-details-marker]:hidden',
            focusRing,
          )}
        >
          {label}
          <span aria-hidden="true" className="text-muted transition-transform group-open:rotate-180">
            ▾
          </span>
        </summary>
        <nav aria-label={label} className="px-4 pb-4">
          {list}
        </nav>
      </details>
      {/* from 1024px: a column beside the text */}
      <nav
        aria-labelledby={`${id}-label`}
        className="hidden lg:block lg:max-h-[calc(100dvh-var(--nav,72px)-var(--announce,0px)-3rem)] lg:overflow-y-auto"
      >
        <p id={`${id}-label`} className="mb-3 text-small font-medium text-muted">
          {label}
        </p>
        {list}
      </nav>
    </div>
  )
}
