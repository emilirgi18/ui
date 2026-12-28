'use client'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { Photo, type PhotoProps } from '../foundations/Photo.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { PHOTO_DIALOG_LABELS, PhotoDialog } from './photo-dialog.js'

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
  /** The photos, in order: each a Photo's props, and the large image's address the dialog shows. */
  photos: readonly GalleryPhoto[]
  /** `grid`: three across from 1024px, two below. `mosaic`: four across, the first photo two by two. */
  layout?: 'grid' | 'mosaic'
  /** Its words, for another language: the enlarged view's name, its buttons and the count. */
  labels?: GalleryLabels
  /** Classes for its root. */
  className?: string
}

const LABELS: Required<GalleryLabels> = { ...PHOTO_DIALOG_LABELS, open: 'Open larger' }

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
  const tiles = useRef<(HTMLAnchorElement | null)[]>([])
  const shownIndex = useRef(0)

  useEffect(() => {
    shownIndex.current = index
  }, [index])

  function openAt(event: MouseEvent<HTMLAnchorElement>, at: number) {
    if (event.defaultPrevented || event.button !== 0) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    setIndex(at)
    setOpen(true)
  }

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
      <PhotoDialog
        photos={photos}
        isOpen={open}
        onOpenChange={setOpen}
        index={index}
        onIndexChange={setIndex}
        restoreFocus={() => tiles.current[shownIndex.current] ?? null}
        labels={text}
      />
    </div>
  )
}
