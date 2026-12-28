import { cn } from '../lib/cn.js'

const TILE = {
  sm: 'size-8 rounded-[6px]',
  md: 'size-10 rounded-control',
  lg: 'size-12 rounded-box',
} as const

const SHAPE = {
  square: 'h-[60%] w-[60%]',
  land: 'h-auto max-h-[80%] w-[70%]',
  tall: 'h-[68%] w-auto max-w-[80%]',
  wide: 'h-auto max-h-[58%] w-[80%]',
} as const

export type IconTileProps = {
  /** The logo file (SVG or PNG), in its own colours. */
  src: string
  /** Read out by screen readers. Leave empty when the name is printed beside the tile. */
  label?: string
  /** sm 32px, md 40px (the default) or lg 48px. */
  size?: keyof typeof TILE
  /** How the logo sits: a square mark, a landscape one, a tall one or a wide wordmark. */
  shape?: keyof typeof SHAPE
  /** Classes for the tile, merged with its own. */
  className?: string
}

/**
 * A real logo in its own colours on a light tile, so every brand colour (and black marks) reads on
 * either ground with no filter.
 */
export function IconTile({ src, label = '', size = 'md', shape = 'square', className }: IconTileProps) {
  return (
    <span
      data-slot="icon-tile"
      className={cn('inline-grid shrink-0 place-items-center bg-tile', TILE[size], className)}
    >
      <img
        src={src}
        alt={label}
        width={40}
        height={40}
        loading="lazy"
        decoding="async"
        className={cn('object-contain', SHAPE[shape])}
      />
    </span>
  )
}
