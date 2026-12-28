import { Photo, type PhotoProps } from '../foundations/Photo.js'
import { cn } from '../lib/cn.js'

export type PhotoBandProps = {
  /** Use `phonePosition` (and `sources`) to keep the subject in the 4:5 crop on a phone. */
  photo: Omit<PhotoProps, 'frameClassName'>
  /** Classes for its root, merged with its own. */
  className?: string
}

/**
 * One photograph edge to edge across the screen, on both sides: 21:9 from 1024px, 16:9 from 640px,
 * 4:5 on a phone. Set `photo.priority` when it is near the top. Inside a Section (site.css keeps the
 * page from scrolling sideways). Server-safe.
 */
export function PhotoBand({ photo, className }: PhotoBandProps) {
  return (
    <div data-slot="photo-band" className={cn('mx-[calc(50%-50vw)] w-screen max-w-none', className)}>
      <Photo sizes="100vw" {...photo} frameClassName="aspect-[4/5] sm:aspect-video lg:aspect-[21/9]" />
    </div>
  )
}
