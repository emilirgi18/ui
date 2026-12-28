'use client'
import type { ComponentProps, ReactNode } from 'react'
import {
  Dialog as RACDialog,
  DialogTrigger as RACDialogTrigger,
  Heading as RACHeading,
  Modal,
  ModalOverlay,
  type ModalOverlayProps,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { CloseIcon } from '../lib/icons.js'
import { IconButton } from '../foundations/Button.js'

type DialogContent = ReactNode | ((opts: { close: () => void }) => ReactNode)

type OverlayProps = Pick<
  ModalOverlayProps,
  'isOpen' | 'defaultOpen' | 'onOpenChange' | 'isDismissable' | 'isKeyboardDismissDisabled'
>

export type DialogProps = OverlayProps & {
  /** The heading, which also names the dialog for screen readers. */
  title: ReactNode
  /** The body; a function receives `close`. */
  children: DialogContent
  /** sm 400px · md 520px · lg 720px wide at most. */
  size?: 'sm' | 'md' | 'lg'
  /**
   * `alertdialog` for a decision that must be answered (deleting something): it is not closed by a
   * click outside, and screen readers announce it as urgent.
   */
  role?: 'dialog' | 'alertdialog'
  /** The close button in the corner (on by default for `dialog`). */
  showClose?: boolean
  /** The close button's name for screen readers. Default 'Close'. */
  closeLabel?: string
  /** Classes for the dialog's box, merged with its own. */
  className?: string
}

const SIZE = { sm: 'max-w-[400px]', md: 'max-w-[520px]', lg: 'max-w-[720px]' } as const

const overlayStyles = 'fixed inset-0 z-50 overflow-y-auto bg-scrim'

/**
 * A modal dialog over the page. Put a Button and the Dialog in a `DialogTrigger`, or control it with
 * `isOpen`. Focus moves in and stays in; Escape closes it; focus returns to what opened it.
 */
export function Dialog({
  title,
  children,
  size = 'md',
  role = 'dialog',
  showClose = role === 'dialog',
  closeLabel = 'Close',
  isDismissable = role === 'dialog',
  className,
  ...overlay
}: DialogProps) {
  return (
    <ModalOverlay
      data-slot="modal-overlay"
      isDismissable={isDismissable}
      {...overlay}
      className={cn(overlayStyles, 'grid place-items-center p-4 sm:p-6')}
    >
      <Modal
        data-slot="modal"
        className={cn(
          'w-full rounded-panel border border-line bg-surface text-ink shadow-overlay outline-none',
          SIZE[size],
          className,
        )}
      >
        <RACDialog role={role} className="relative p-6 outline-none sm:p-8">
          {({ close }) => (
            <>
              <RACHeading
                slot="title"
                className={cn('text-h3 font-normal tracking-display text-ink', showClose && 'pr-10')}
              >
                {title}
              </RACHeading>
              {showClose ? (
                <IconButton
                  label={closeLabel}
                  size="sm"
                  onPress={close}
                  className="absolute right-4 top-4 sm:right-5 sm:top-5"
                >
                  <CloseIcon />
                </IconButton>
              ) : null}
              <div className="mt-3 text-body text-ink">
                {typeof children === 'function' ? children({ close }) : children}
              </div>
            </>
          )}
        </RACDialog>
      </Modal>
    </ModalOverlay>
  )
}

/** The dialog's buttons: the main action last, on the right; stacked with it on top on a phone. */
export function DialogFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn('mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end', className)}
      {...props}
    />
  )
}

export type DrawerProps = Omit<DialogProps, 'size' | 'role'> & {
  /** The edge it slides from. */
  side?: 'right' | 'left' | 'bottom'
  /** Pinned under the scrolling body: the drawer's actions. */
  footer?: ReactNode | ((opts: { close: () => void }) => ReactNode)
}

const SIDE = {
  right: 'inset-y-0 right-0 h-full w-full max-w-md border-l',
  left: 'inset-y-0 left-0 h-full w-full max-w-md border-r',
  bottom: 'inset-x-0 bottom-0 max-h-[85svh] w-full rounded-t-panel border-t',
} as const

/** A panel that slides in from an edge: filters, details, a form beside a list. Modal, like Dialog. */
export function Drawer({
  title,
  children,
  footer,
  side = 'right',
  showClose = true,
  closeLabel = 'Close',
  isDismissable = true,
  className,
  ...overlay
}: DrawerProps) {
  return (
    <ModalOverlay
      data-slot="modal-overlay"
      isDismissable={isDismissable}
      {...overlay}
      className={overlayStyles}
    >
      <Modal
        data-slot="drawer"
        data-side={side}
        className={cn(
          'fixed flex flex-col border-line bg-surface text-ink shadow-overlay outline-none',
          SIDE[side],
          className,
        )}
      >
        <RACDialog className="flex min-h-0 flex-1 flex-col outline-none">
          {({ close }) => (
            <>
              <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
                <RACHeading slot="title" className="pt-1.5 text-lead font-medium text-ink">
                  {title}
                </RACHeading>
                {showClose ? (
                  <IconButton label={closeLabel} size="sm" onPress={close} className="-mr-2">
                    <CloseIcon />
                  </IconButton>
                ) : null}
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
                {typeof children === 'function' ? children({ close }) : children}
              </div>
              {footer ? (
                <div className="flex flex-col-reverse gap-3 border-t border-line px-6 py-4 sm:flex-row sm:justify-end">
                  {typeof footer === 'function' ? footer({ close }) : footer}
                </div>
              ) : null}
            </>
          )}
        </RACDialog>
      </Modal>
    </ModalOverlay>
  )
}

/** Wraps a trigger (a Button) and its Dialog or Drawer; opens on press. React Aria's DialogTrigger. */
export const DialogTrigger = RACDialogTrigger
