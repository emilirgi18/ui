import type { ComponentProps, ElementType } from 'react'
import { cn } from '../lib/cn.js'

export type WrapProps<T extends ElementType = 'div'> = {
  /** The element to render, a div by default (`'main'`, `'section'`). */
  as?: T
} & Omit<ComponentProps<T>, 'as'>

/**
 * The content column (`.wrap`): at most `--container` wide (1280px), the same side margin (`--gut`)
 * everywhere, so every block starts and ends on the same two lines.
 */
export function Wrap<T extends ElementType = 'div'>({ as, className, ...props }: WrapProps<T>) {
  const Tag = (as ?? 'div') as ElementType
  return <Tag className={cn('wrap', className)} {...props} />
}
