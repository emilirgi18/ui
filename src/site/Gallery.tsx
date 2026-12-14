'use client'
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { Dialog, Modal, ModalOverlay } from 'react-aria-components'
import { IconButton } from '../foundations/Button.js'
import { Photo, type PhotoProps } from '../foundations/Photo.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from '../lib/icons.js'

export type GalleryPhoto = Omit<PhotoProps, 'frameClassName'> & {
  id: string
  /** The large image's address: the tile links to it, and the dialog shows it. */
  full: string
}

/** Plain strings, so a server page can pass them. `count` takes `{index}` and `{total}`. */
export type GalleryLabels = {
  dialog?: string
  open?: string
  previous?: string
  next?: string
  close?: string
  count?: string
}

export type GalleryProps = {
  photos: readonly GalleryPhoto[]
  /** `grid`: three across from 1024px, two below. `mosaic`: four across, the first photo two by two. */
  layout?: 'grid' | 'mosaic'
  labels?: GalleryLabels
  className?: string
}

const LABELS: Required<GalleryLabels> = {
  dialog: 'Photos',
  open: 'Open larger',
  previous: 'Previous photo',
  next: 'Next photo',
  close: 'Close',
  count: '{index} of {total}',
}

function fill(template: string, index: number, total: number) {
  return template.replaceAll('{index}', String(index)).replaceAll('{total}', String(total))
}

function tileSizes(layout: 'grid' | 'mosaic', first: boolean) {
  if (layout === 'grid') return '(min-width: 1024px) 33vw, 50vw'
  return first ? '(min-width: 1024px) 50vw, 100vw' : '(min-width: 1024px) 25vw, 50vw'
}

/**
 * Photographs in a grid or a mosaic. Each is a link to its large image, so it works without script;
 * with script a press opens the photo large in a dialog: previous and next (buttons and arrow keys,
 * wrapping round), the count, Escape to close, focus back on the tile of the photo last shown.
 * No captions, no swipe, nothing moves on its own.
 */
export function Gallery({ photos, layout = 'grid', labels, className }: GalleryProps) {
  const text = { ...LABELS, ...labels }
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)
  const [moved, setMoved] = useState(false)
  const tiles = useRef<(HTMLAnchorElement | null)[]>([])
  const shownIndex = useRef(0)
  const total = photos.length

  useEffect(() => {
    shownIndex.current = index
  }, [index])

  function openAt(event: MouseEvent<HTMLAnchorElement>, at: number) {
    if (event.defaultPrevented || event.button !== 0) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    setIndex(at)
    setMoved(false)
    setOpen(true)
  }

  function move(step: 1 | -1) {
    setIndex((at) => (at + step + total) % total)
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
    <div data-slot="gallery" data-layout={layout} className={className}>
      <ul
        className={cn(
          'grid grid-cols-2 gap-(--card-gap)',
          layout === 'grid' ? 'lg:grid-cols-3' : 'lg:grid-cols-4',
        )}
      >
        {photos.map(({ id, full, sizes, ...photo }, at) => {
          const first = layout === 'mosaic' && at === 0
          return (
            <li key={id} className={cn('min-w-0', first && 'col-span-2 lg:row-span-2')}>
              <a
                ref={(node) => {
                  tiles.current[at] = node
                }}
                href={full}
                data-slot="gallery-tile"
                onClick={(event) => openAt(event, at)}
                className={cn('block h-full rounded-box', focusRing)}
              >
                <Photo
                  {...photo}
                  sizes={sizes ?? tileSizes(layout, first)}
                  frameClassName={cn('aspect-[4/3] rounded-box', first && 'lg:aspect-auto lg:h-full')}
                />
                {/* a space, so the link's name reads "{alt} Open larger" */}{' '}
                <span className="sr-only">{text.open}</span>
              </a>
            </li>
          )
        })}
      </ul>
      <ModalOverlay
        isOpen={open}
        onOpenChange={setOpen}
        isDismissable
        restoreFocus={() => tiles.current[shownIndex.current] ?? null}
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
    </div>
  )
}
