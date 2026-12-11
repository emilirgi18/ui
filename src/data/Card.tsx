import type { ComponentProps, ElementType } from 'react'
import { cn } from '../lib/cn.js'

const PADDING = { none: '', sm: 'p-4', md: 'p-6', lg: 'p-8' } as const

export type CardProps<T extends ElementType = 'div'> = {
  as?: T
  padding?: keyof typeof PADDING
} & Omit<ComponentProps<T>, 'as'>

/** A raised box on the surface colour. For a whole card that links somewhere, use LinkCard. */
export function Card<T extends ElementType = 'div'>({
  as,
  padding = 'md',
  className,
  ...props
}: CardProps<T>) {
  const Tag = (as ?? 'div') as ElementType
  return (
    <Tag
      data-slot="card"
      className={cn('rounded-box border border-line bg-surface text-ink', PADDING[padding], className)}
      {...props}
    />
  )
}
