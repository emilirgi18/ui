import { cn } from '../lib/cn.js'

/** The one arrow. Decorative: the words beside it carry the meaning. It slides 3px when its link is hovered. */
export function ArrowIcon({
  className,
}: {
  /** Classes for the svg, merged with its own. */
  className?: string
}) {
  return (
    <svg
      data-slot="arrow"
      viewBox="0 0 12 12"
      aria-hidden="true"
      className={cn('size-3 shrink-0 fill-none stroke-current stroke-[1.5]', className)}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M1 6h8" />
      <path d="M5 2.5 8.5 6 5 9.5" />
    </svg>
  )
}
