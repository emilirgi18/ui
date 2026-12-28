'use client'
import { Children, useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { IconButton } from '../foundations/Button.js'
import { cn } from '../lib/cn.js'
import { useHydrated } from '../lib/hydrated.js'
import { ChevronLeftIcon, ChevronRightIcon } from '../lib/icons.js'

export type ScrollRowProps = {
  /** Names the row for screen readers: "Photos of the kitchen". */
  label: string
  /** The items: photos or cards. Each becomes a list item. */
  children: ReactNode
  /** How wide each item is: `photo` (a third on a wide screen), `card` (a quarter), `wide` (most of it). */
  itemSize?: 'photo' | 'card' | 'wide'
  /** The two scroll buttons' names, for another language. */
  labels?: { previous?: string; next?: string }
  /** Classes for its root, merged with its own. */
  className?: string
}

const SIZE = {
  photo: 'w-[82%] sm:w-[46%] lg:w-[31.5%]',
  card: 'w-[72%] sm:w-[42%] lg:w-[23.5%]',
  wide: 'w-[88%] lg:w-[64%]',
}

/**
 * A row you scroll yourself: photos or cards side by side, with snap points, by touch, the wheel or the
 * keyboard (the row takes focus). Previous and Next scroll by the row's width, are disabled at the ends
 * and hidden when everything fits. It never moves by itself, and jumps under reduced motion. Before
 * the page's script runs it scrolls without its buttons.
 */
export function ScrollRow({ label, children, itemSize = 'photo', labels, className }: ScrollRowProps) {
  const hydrated = useHydrated()
  const row = useRef<HTMLDivElement>(null)
  const id = useId()
  const [ends, setEnds] = useState({ fits: true, start: true, end: true })

  const measure = useCallback(() => {
    const el = row.current
    if (!el) return
    const room = el.scrollWidth - el.clientWidth
    // in a right-to-left page scrollLeft runs from 0 down to minus the room
    const at = Math.abs(el.scrollLeft)
    setEnds({ fits: room <= 1, start: at <= 1, end: at >= room - 1 })
  }, [])

  useEffect(() => {
    const el = row.current
    if (!el) return
    measure()
    // without ResizeObserver (an old browser, a test's DOM) the ends still follow the scroll
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    observer?.observe(el)
    el.addEventListener('scroll', measure, { passive: true })
    return () => {
      observer?.disconnect()
      el.removeEventListener('scroll', measure)
    }
  }, [measure])

  const scroll = (direction: 1 | -1) => {
    const el = row.current
    if (!el) return
    const rtl = getComputedStyle(el).direction === 'rtl'
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollBy({
      left: direction * (rtl ? -1 : 1) * el.clientWidth * 0.9,
      behavior: still ? 'auto' : 'smooth',
    })
  }

  return (
    <div data-slot="scroll-row" className={cn('flex min-w-0 flex-col gap-3', className)}>
      {hydrated && !ends.fits ? (
        <div className="flex justify-end gap-2">
          <IconButton
            label={labels?.previous ?? 'Previous'}
            variant="secondary"
            size="sm"
            aria-controls={id}
            isDisabled={ends.start}
            onPress={() => scroll(-1)}
          >
            <ChevronLeftIcon className="size-4 rtl:rotate-180" />
          </IconButton>
          <IconButton
            label={labels?.next ?? 'Next'}
            variant="secondary"
            size="sm"
            aria-controls={id}
            isDisabled={ends.end}
            onPress={() => scroll(1)}
          >
            <ChevronRightIcon className="size-4 rtl:rotate-180" />
          </IconButton>
        </div>
      ) : null}
      <div
        ref={row}
        id={id}
        role="region"
        aria-label={label}
        tabIndex={0}
        data-slot="scroll-row-track"
        className={cn(
          'min-w-0 snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-box pb-2',
          'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus focus-visible:outline-solid',
        )}
      >
        <ul className="flex gap-4">
          {Children.toArray(children).map((child, i) => (
            // relative: hidden words (sr-only) inside an item stay inside the row's scrolling box
            <li key={i} className={cn('relative shrink-0 snap-start', SIZE[itemSize])}>
              {child}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
