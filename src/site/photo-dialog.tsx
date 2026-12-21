'use client'
import { useState, type KeyboardEvent } from 'react'
import { Dialog, Modal, ModalOverlay } from 'react-aria-components'
import { IconButton } from '../foundations/Button.js'
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from '../lib/icons.js'

/** A photo the dialog shows: its large file and what it shows. */
export type DialogPhoto = { id: string; full: string; alt: string }

/** Plain strings, so a server page can pass them. `count` takes `{index}` and `{total}`. */
export type PhotoDialogLabels = {
  dialog?: string
  previous?: string
  next?: string
  close?: string
  count?: string
}

export const PHOTO_DIALOG_LABELS: Required<PhotoDialogLabels> = {
  dialog: 'Photos',
  previous: 'Previous photo',
  next: 'Next photo',
  close: 'Close',
  count: '{index} of {total}',
}

function fill(template: string, index: number, total: number) {
  return template.replaceAll('{index}', String(index)).replaceAll('{total}', String(total))
}

export type PhotoDialogProps = {
  photos: readonly DialogPhoto[]
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  /** The photo shown. */
  index: number
  onIndexChange: (index: number) => void
  /** Where focus goes when it closes: the opener of the photo last shown. */
  restoreFocus: () => HTMLElement | null
  labels?: PhotoDialogLabels
}

/**
 * Photos large in a dark dialog, one at a time: previous and next (buttons and arrow keys, wrapping
 * round), the count, Escape to close. A move is announced with the count and the photo's alt text.
 * Shared by Gallery and ProductHeader; internal.
 */
export function PhotoDialog({
  photos,
  isOpen,
  onOpenChange,
  index,
  onIndexChange,
  restoreFocus,
  labels,
}: PhotoDialogProps) {
  const text = { ...PHOTO_DIALOG_LABELS, ...labels }
  const total = photos.length
  // nothing is announced until the visitor moves; each opening starts quiet
  const [moved, setMoved] = useState(false)
  const [wasOpen, setWasOpen] = useState(isOpen)
  if (wasOpen !== isOpen) {
    setWasOpen(isOpen)
    if (isOpen) setMoved(false)
  }

  function move(step: 1 | -1) {
    onIndexChange((index + step + total) % total)
    setMoved(true)
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      move(-1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      move(1)
    }
  }

  const shown = photos[index]
  const count = fill(text.count, index + 1, total)

  return (
    <ModalOverlay
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      isDismissable
      restoreFocus={restoreFocus}
      data-slot="gallery-overlay"
      className="dark fixed inset-0 z-50 bg-[#0b0b0c] text-ink"
    >
      <Modal className="size-full">
        {/* the arrow keys move wherever focus is in the dialog, the dialog itself included */}
        <div className="size-full" onKeyDown={onKeyDown}>
          <Dialog
            aria-label={text.dialog}
            data-slot="gallery-dialog"
            className="flex size-full flex-col outline-none"
          >
            {({ close }) => (
              <>
                <div className="flex justify-end p-3 sm:p-4">
                  <IconButton label={text.close} variant="secondary" onPress={close}>
                    <CloseIcon />
                  </IconButton>
                </div>
                <div className="flex min-h-0 flex-1 items-center justify-center px-3 sm:px-6">
                  {shown ? (
                    <img
                      key={shown.id}
                      src={shown.full}
                      alt={shown.alt}
                      data-slot="gallery-image"
                      className="size-full object-contain"
                    />
                  ) : null}
                </div>
                <div className="flex items-center justify-center gap-4 p-3 sm:p-4">
                  <IconButton label={text.previous} variant="secondary" onPress={() => move(-1)}>
                    <ChevronLeftIcon />
                  </IconButton>
                  <p className="min-w-20 text-center text-small text-muted tabular-nums" aria-hidden="true">
                    {count}
                  </p>
                  <IconButton label={text.next} variant="secondary" onPress={() => move(1)}>
                    <ChevronRightIcon />
                  </IconButton>
                </div>
                <p className="sr-only" aria-live="polite" data-slot="gallery-live">
                  {moved && shown ? `${count}: ${shown.alt}` : ''}
                </p>
              </>
            )}
          </Dialog>
        </div>
      </Modal>
    </ModalOverlay>
  )
}
