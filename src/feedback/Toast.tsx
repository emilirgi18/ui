'use client'
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { Button as RACButton } from 'react-aria-components'
import { IconButton } from '../foundations/Button.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { CloseIcon } from '../lib/icons.js'
import { ToneIcon, type Tone } from './tone.js'

export type ToastContent = {
  title: ReactNode
  description?: ReactNode
  tone?: Tone
  /** One action, e.g. "Undo". A toast with an action stays until it is used or dismissed. */
  action?: { label: string; onAction: () => void }
}

export type ToastOptions = {
  /** Milliseconds before it leaves by itself; 0 keeps it. Default 5000, or 0 for danger and actions. */
  timeout?: number
}

export type QueuedToast = { key: string; content: ToastContent; timeout: number }

type Timer = { remaining: number; started: number; handle: ReturnType<typeof setTimeout> | undefined }

/** A store of toasts. Mirrors React Aria's ToastQueue (ADR-007). */
export class ToastQueue {
  private items: QueuedToast[] = []
  private listeners = new Set<() => void>()
  private timers = new Map<string, Timer>()
  private paused = false
  private counter = 0

  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }
  getSnapshot = () => this.items

  add(content: ToastContent, options: ToastOptions = {}) {
    const key = `toast-${++this.counter}`
    const sticky = content.tone === 'danger' || Boolean(content.action)
    const timeout = options.timeout ?? (sticky ? 0 : 5000)
    this.items = [...this.items, { key, content, timeout }]
    if (timeout > 0) this.startTimer(key, timeout)
    this.emit()
    return key
  }

  close(key: string) {
    const timer = this.timers.get(key)
    if (timer?.handle) clearTimeout(timer.handle)
    this.timers.delete(key)
    const next = this.items.filter((t) => t.key !== key)
    if (next.length !== this.items.length) {
      this.items = next
      this.emit()
    }
  }

  clear() {
    for (const t of this.items) this.close(t.key)
  }

  pauseAll() {
    if (this.paused) return
    this.paused = true
    const now = Date.now()
    for (const timer of this.timers.values()) {
      if (timer.handle) clearTimeout(timer.handle)
      timer.handle = undefined
      timer.remaining -= now - timer.started
    }
  }

  resumeAll() {
    if (!this.paused) return
    this.paused = false
    for (const [key, timer] of this.timers) this.startTimer(key, Math.max(timer.remaining, 1000))
  }

  private startTimer(key: string, ms: number) {
    const timer: Timer = { remaining: ms, started: Date.now(), handle: undefined }
    if (!this.paused) timer.handle = setTimeout(() => this.close(key), ms)
    this.timers.set(key, timer)
  }

  private emit() {
    for (const l of this.listeners) l()
  }
}

/** The default queue, read by a ToastRegion without a `queue` prop. */
export const toasts = new ToastQueue()

/** Shows a toast on the default queue: `toast('Saved')` or `toast({ title, description, tone, action })`. */
export function toast(content: string | ToastContent, options?: ToastOptions) {
  return toasts.add(typeof content === 'string' ? { title: content } : content, options)
}

const PLACEMENT = {
  'bottom end': 'bottom-0 right-0 items-end',
  'bottom start': 'bottom-0 left-0 items-start',
  'top end': 'top-0 right-0 items-end',
  'top start': 'top-0 left-0 items-start',
  bottom: 'bottom-0 inset-x-0 items-center',
  top: 'top-0 inset-x-0 items-center',
} as const

export type ToastRegionProps = {
  /**
    The queue it shows: by default `toasts`, the one `toast()` adds to. Your own keeps a region's toasts
    apart.
  */
  queue?: ToastQueue
  /** The landmark's name for screen readers. */
  label?: string
  /** The dismiss button's name. */
  dismissLabel?: string
  /**
    The corner or edge they appear at: 'bottom end' (the default), 'bottom start', 'top end', 'top start',
    'bottom' or 'top'.
  */
  placement?: keyof typeof PLACEMENT
  /** At most this many on screen; the rest wait. */
  visible?: number
  /** Classes for the fixed region, merged with its own. */
  className?: string
}

/** Where toasts appear. Mount it once, near the root of the app. */
export function ToastRegion({
  queue = toasts,
  label = 'Notifications',
  dismissLabel = 'Dismiss',
  placement = 'bottom end',
  visible = 4,
  className,
}: ToastRegionProps) {
  const items = useSyncExternalStore(queue.subscribe, queue.getSnapshot, queue.getSnapshot)
  const shown = items.slice(0, visible)
  return (
    <div
      data-slot="toast-region"
      role="region"
      aria-label={label}
      className={cn(
        'pointer-events-none fixed z-[60] flex w-full flex-col p-4 sm:w-auto sm:p-6',
        PLACEMENT[placement],
        className,
      )}
      onMouseEnter={() => queue.pauseAll()}
      onMouseLeave={() => queue.resumeAll()}
      onFocus={() => queue.pauseAll()}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) queue.resumeAll()
      }}
    >
      {/* danger toasts: role="alert" announces each at once; they sit on top */}
      <ol className="flex w-full flex-col gap-3 sm:w-96 empty:hidden">
        {shown
          .filter((t) => t.content.tone === 'danger')
          .map((t) => (
            <ToastItem key={t.key} toast={t} onClose={() => queue.close(t.key)} dismissLabel={dismissLabel} />
          ))}
      </ol>
      {/* every other toast: a polite live list, present before anything is added to it */}
      <ol
        aria-live="polite"
        aria-relevant="additions"
        className="mt-3 flex w-full flex-col gap-3 first:mt-0 sm:w-96"
      >
        {shown
          .filter((t) => t.content.tone !== 'danger')
          .map((t) => (
            <ToastItem key={t.key} toast={t} onClose={() => queue.close(t.key)} dismissLabel={dismissLabel} />
          ))}
      </ol>
    </div>
  )
}

function ToastItem({
  toast,
  onClose,
  dismissLabel,
}: {
  toast: QueuedToast
  onClose: () => void
  dismissLabel: string
}) {
  const { title, description, tone = 'neutral', action } = toast.content
  const [exiting, setExiting] = useState(false)
  const ref = useRef<HTMLLIElement>(null)
  const leave = useCallback(() => setExiting(true), [])

  useEffect(() => {
    if (!exiting) return
    const el = ref.current
    const running = el?.getAnimations?.().length ?? 0
    if (!running) return onClose()
    const done = setTimeout(onClose, 400)
    return () => clearTimeout(done)
  }, [exiting, onClose])

  return (
    <li
      ref={ref}
      data-slot="toast"
      data-tone={tone}
      data-exiting={exiting || undefined}
      onAnimationEnd={() => exiting && onClose()}
      className="pointer-events-auto flex w-full items-start gap-3 rounded-box border border-line bg-surface p-4 text-ink shadow-overlay"
    >
      <ToneIcon tone={tone} className="mt-0.5" />
      <div className="min-w-0 flex-1" role={tone === 'danger' ? 'alert' : undefined}>
        <p className="text-body font-medium">{title}</p>
        {description ? <p className="mt-0.5 text-small text-muted">{description}</p> : null}
        {action ? (
          <RACButton
            onPress={() => {
              action.onAction()
              leave()
            }}
            className={cn(
              'touch-target mt-2 cursor-pointer rounded-[4px] text-small font-medium text-action hovered:underline',
              focusRing,
            )}
          >
            {action.label}
          </RACButton>
        ) : null}
      </div>
      <IconButton label={dismissLabel} size="sm" onPress={leave} className="-mr-1.5 -mt-1.5">
        <CloseIcon />
      </IconButton>
    </li>
  )
}
