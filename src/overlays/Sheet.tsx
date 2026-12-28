'use client'
import type { ReactNode } from 'react'
import {
  Heading as RACHeading,
  Sheet as RACSheet,
  SheetBackdrop,
  SheetContent,
  SheetOverlay,
  SheetTrigger as RACSheetTrigger,
  type SheetOverlayProps,
} from 'react-aria-components'
import { IconButton } from '../foundations/Button.js'
import { cn } from '../lib/cn.js'
import { CloseIcon } from '../lib/icons.js'

type SheetContentFn = ReactNode | ((opts: { close: () => void }) => ReactNode)

export type SheetProps = Pick<SheetOverlayProps, 'isOpen' | 'defaultOpen' | 'onOpenChange'> & {
  /** The heading, which also names the sheet for screen readers. */
  title: ReactNode
  /** The body; a function receives `close`. It scrolls when taller than the sheet. */
  children: SheetContentFn
  /** Pinned under the body: the sheet's actions. */
  footer?: SheetContentFn
  /** The edge it comes from; `start` and `end` follow the reading direction. */
  position?: 'bottom' | 'top' | 'start' | 'end'
  /**
   * Where it stops, as how much of it shows: `['50%', '100%']` opens it half way and lets a swipe
   * take it to full height. Pixels as numbers. Without stops it opens in full.
   */
  snapPoints?: Array<number | string>
  /** Closed by a swipe, the backdrop and Escape (true), or only by its own buttons. */
  isDismissable?: boolean
  /** The Close button in its header (on by default). */
  showClose?: boolean
  /** The close button's name for screen readers. Default 'Close'. */
  closeLabel?: string
  /** Classes for the sheet's panel, merged with its own. */
  className?: string
}

const SHAPE = {
  bottom: 'max-h-[90dvh] w-full rounded-t-panel border-t md:max-w-[640px] md:border-x',
  top: 'max-h-[90dvh] w-full rounded-b-panel border-b md:max-w-[640px] md:border-x',
  side: 'h-dvh w-full min-[400px]:w-[360px]',
} as const

/**
 * A panel that comes in from an edge of the screen and can be swiped away: a phone's bottom panel
 * of options, filters or details. Bottom by default; from 768px a bottom sheet is at most 640px wide,
 * centred. Put a Button and the Sheet in a `SheetTrigger`, or control it with `isOpen`. Focus moves
 * in; Escape, the backdrop, a swipe or the Close button close it; focus returns to the trigger. For
 * a side panel on any screen, Drawer stays the simpler choice.
 */
export function Sheet({
  title,
  children,
  footer,
  position = 'bottom',
  snapPoints,
  isDismissable = true,
  showClose = true,
  closeLabel = 'Close',
  className,
  ...state
}: SheetProps) {
  const side = position === 'start' || position === 'end'
  // the grab bar sits on the edge it is swiped from
  const grabber = (
    <div
      data-slot="sheet-grabber"
      aria-hidden="true"
      className={cn(
        'mx-auto h-1 w-10 shrink-0 rounded-full bg-line-strong',
        position === 'top' ? 'my-2' : 'mt-2',
      )}
    />
  )
  return (
    <SheetOverlay
      data-slot="sheet-overlay"
      position={position}
      snapPoints={snapPoints}
      preventDismissal={!isDismissable}
      {...state}
      className="z-50"
    >
      <SheetBackdrop data-slot="sheet-backdrop" swipeAnimation="ui-sheet-fade" className="bg-scrim" />
      <RACSheet
        data-slot="sheet"
        className={({ position: edge }) =>
          cn(
            'flex flex-col border-line bg-surface text-ink shadow-overlay outline-none',
            side ? SHAPE.side : SHAPE[position as 'bottom' | 'top'],
            side && (edge === 'left' ? 'border-r' : 'border-l'),
            className,
          )
        }
      >
        <SheetContent className="flex min-h-0 flex-1 flex-col outline-none">
          {({ close }) => (
            <>
              <div className="border-b border-line px-6 pb-3">
                {position === 'bottom' ? grabber : null}
                <div
                  className={cn(
                    'flex items-start justify-between gap-4',
                    position === 'bottom' ? 'pt-2' : 'pt-4',
                  )}
                >
                  <RACHeading slot="title" className="pt-1.5 text-lead font-medium text-ink">
                    {title}
                  </RACHeading>
                  {showClose ? (
                    <IconButton
                      label={closeLabel}
                      size="sm"
                      onPress={close}
                      className="-mr-2 pointer-coarse:size-11"
                    >
                      <CloseIcon />
                    </IconButton>
                  ) : null}
                </div>
              </div>
              <div
                data-slot="sheet-body"
                className={cn(
                  'min-h-0 flex-1 px-6 py-5',
                  // with stops, a swipe on the body moves the sheet until it is fully open
                  snapPoints?.length ? 'overflow-hidden in-data-expanded:overflow-y-auto' : 'overflow-y-auto',
                )}
              >
                {typeof children === 'function' ? children({ close }) : children}
              </div>
              {footer ? (
                <div className="flex flex-col-reverse gap-3 border-t border-line px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end">
                  {typeof footer === 'function' ? footer({ close }) : footer}
                </div>
              ) : null}
              {position === 'top' ? grabber : null}
            </>
          )}
        </SheetContent>
      </RACSheet>
    </SheetOverlay>
  )
}

/** Wraps a trigger (a Button) and its Sheet; opens on press. React Aria's SheetTrigger. */
export const SheetTrigger = RACSheetTrigger
