import type { CSSProperties, ComponentProps } from 'react'
import { cn } from '../lib/cn.js'

export type PhotoSource = {
  /** e.g. `image/avif`, `image/webp` */
  type: string
  srcSet: string
}

export type PhotoProps = Omit<ComponentProps<'img'>, 'alt' | 'width' | 'height'> & {
  /** What it shows, for screen readers. An empty string only for a purely decorative picture. */
  alt: string
  /** The image's own size: sets the aspect ratio so nothing shifts while it loads. */
  width: number
  /** The image's own height, with `width`. */
  height: number
  /** Modern formats before the `src` fallback, each with its own srcSet. */
  sources?: PhotoSource[]
  /** Load first (the hero's picture). Everything else loads lazily. */
  priority?: boolean
  /** object-position, to keep the subject in a crop: "30% 40%". */
  position?: string
  /** A different object-position under 640px. */
  phonePosition?: string
  /** Zoom to 103% on hover even when no link is around it. */
  zoom?: boolean
  /** Classes for the frame (`<picture>`): its size, radius and aspect ratio. */
  frameClassName?: string
}

/**
 * A photograph: modern formats with a fallback, its size set so nothing shifts, lazy unless it is the
 * first thing on screen. Its frame clips the hover zoom (motion.css). Never filtered or captioned.
 */
export function Photo({
  alt,
  width,
  height,
  sources = [],
  sizes,
  priority,
  position,
  phonePosition,
  zoom,
  className,
  frameClassName,
  style,
  ...props
}: PhotoProps) {
  const vars = {
    ...(position ? { '--pos': position } : {}),
    ...(phonePosition ? { '--pos-phone': phonePosition } : {}),
    ...style,
  } as CSSProperties
  return (
    <picture
      data-slot="photo"
      data-zoom={zoom || undefined}
      className={cn('block overflow-hidden', frameClassName)}
    >
      {sources.map((s) => (
        <source key={s.type} type={s.type} srcSet={s.srcSet} sizes={sizes} />
      ))}
      <img
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : undefined}
        className={cn(
          'block h-full w-full object-cover [object-position:var(--pos,50%_50%)] max-sm:[object-position:var(--pos-phone,var(--pos,50%_50%))]',
          className,
        )}
        style={vars}
        {...props}
      />
    </picture>
  )
}
