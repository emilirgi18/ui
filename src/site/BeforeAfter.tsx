'use client'
import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type TouchEvent,
} from 'react'
import { Slider, SliderThumb, SliderTrack } from 'react-aria-components'
import { Photo, type PhotoProps } from '../foundations/Photo.js'
import { cn } from '../lib/cn.js'
import { ChevronLeftIcon, ChevronRightIcon } from '../lib/icons.js'

/** Plain strings. `value` fills in `{before}` and `{after}`, the share of each photo shown. */
export type BeforeAfterLabels = { before?: string; after?: string; value?: string }

export type BeforeAfterProps = {
  /** Shown left of the divider; its alt text says what it shows. */
  before: Omit<PhotoProps, 'frameClassName'>
  /** Shown right of the divider, at the same size as `before`. */
  after: Omit<PhotoProps, 'frameClassName'>
  /** Names the divider for screen readers: "Kitchen, before and after". */
  label: string
  /** Where the divider starts, in percent from the left: 50. */
  defaultValue?: number
  /** Its words, for another language: the two photos' names and how the slider's value is read out. */
  labels?: BeforeAfterLabels
  /** Classes for its root, merged with its own. */
  className?: string
}

// how far a finger moves before a touch counts as a drag; a smaller move that ends is a tap
const SLOP = 8

/**
 * Two photos split by a divider: the before photo left of it, the after photo right. Drag the divider,
 * use the arrow keys, Page Up and Page Down, Home and End, or click or tap anywhere on the photos.
 * On a touch screen the page still scrolls up and down over the photos; only a sideways drag or a tap
 * moves the divider. Before the page's script runs it is a still 50/50 split with both alt texts.
 * The split is a CSS variable on the element (`--split`), as the Slider's inline position.
 */
export function BeforeAfter({
  before,
  after,
  label,
  defaultValue = 50,
  labels,
  className,
}: BeforeAfterProps) {
  const l = { before: 'Before', after: 'After', value: 'Before {before}%, after {after}%', ...labels }
  const [value, setValue] = useState(() => Math.min(100, Math.max(0, defaultValue)))
  const track = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const touch = useRef<{ id: number; x: number; y: number; dragging: boolean } | null>(null)
  const text = l.value
    .replace('{before}', String(Math.round(value)))
    .replace('{after}', String(100 - Math.round(value)))

  // React Aria writes the value as a bare number; this says what it means
  useLayoutEffect(() => {
    input.current?.setAttribute('aria-valuetext', text)
  })

  const at = (clientX: number) => {
    const el = track.current
    if (!el) return value
    const box = el.getBoundingClientRect()
    const share = ((clientX - box.left) / box.width) * 100
    const turned = getComputedStyle(el).direction === 'rtl'
    return Math.round(Math.min(100, Math.max(0, turned ? 100 - share : share)))
  }

  // a touch on the photos (not the handle) is ours: React Aria would move the divider the moment a
  // finger lands, even one that is about to scroll the page
  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'touch') return
    if ((event.target as Element).closest('[data-slot="before-after-handle"]')) return
    event.stopPropagation()
    touch.current = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false }
  }
  // React Aria also starts on touchstart, and cancels it, which would stop the page scrolling
  const touchStart = (event: TouchEvent<HTMLDivElement>) => {
    if ((event.target as Element).closest('[data-slot="before-after-handle"]')) return
    event.stopPropagation()
  }
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const t = touch.current
    if (!t || t.id !== event.pointerId) return
    const dx = event.clientX - t.x
    const dy = event.clientY - t.y
    if (!t.dragging && Math.abs(dx) > SLOP && Math.abs(dx) > Math.abs(dy)) t.dragging = true
    if (t.dragging) setValue(at(event.clientX))
  }
  const up = (event: PointerEvent<HTMLDivElement>) => {
    const t = touch.current
    if (!t || t.id !== event.pointerId) return
    if (!t.dragging && Math.hypot(event.clientX - t.x, event.clientY - t.y) <= SLOP)
      setValue(at(event.clientX))
    touch.current = null
  }
  const cancel = () => {
    touch.current = null
  }

  return (
    <Slider
      data-slot="before-after"
      aria-label={label}
      minValue={0}
      maxValue={100}
      value={value}
      onChange={(next) => setValue(next as number)}
      className={cn('relative min-w-0', className)}
    >
      <div
        onPointerDownCapture={down}
        onTouchStartCapture={touchStart}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={cancel}
      >
        <SliderTrack
          ref={track}
          // React Aria stops the page scrolling on its track; over a photo the page must still scroll
          style={{ touchAction: 'pan-y' }}
          className="relative cursor-ew-resize overflow-hidden rounded-box select-none"
        >
          <div className="relative" style={{ '--split': `${value}%` } as CSSProperties}>
            <Photo {...before} />
            <div
              data-slot="before-after-after"
              className="absolute inset-0 [clip-path:inset(0_0_0_var(--split))]"
            >
              <Photo {...after} frameClassName="h-full" />
            </div>
            <span
              aria-hidden="true"
              className="absolute top-3 left-3 rounded-[4px] bg-bg/90 px-2 py-1 text-label font-medium text-ink"
            >
              {l.before}
            </span>
            <span
              aria-hidden="true"
              className="absolute top-3 right-3 rounded-[4px] bg-bg/90 px-2 py-1 text-label font-medium text-ink"
            >
              {l.after}
            </span>
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-(--split) w-0.5 -translate-x-1/2 bg-bg shadow-[0_0_0_1px_rgb(0_0_0/0.15)]"
            />
          </div>
          <SliderThumb
            inputRef={input}
            data-slot="before-after-handle"
            className={cn(
              'top-1/2 grid size-11 cursor-grab place-items-center rounded-full border border-line-strong bg-bg text-ink shadow-raised',
              'data-dragging:cursor-grabbing',
              'outline-none data-focus-visible:outline-2 data-focus-visible:outline-offset-2 data-focus-visible:outline-focus data-focus-visible:outline-solid',
            )}
          >
            <span aria-hidden="true" className="flex">
              <ChevronLeftIcon className="size-4" />
              <ChevronRightIcon className="-ml-1 size-4" />
            </span>
          </SliderThumb>
        </SliderTrack>
      </div>
    </Slider>
  )
}
