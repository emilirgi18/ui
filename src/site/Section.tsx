import type { CSSProperties, ComponentProps, ReactNode } from 'react'
import { Wrap } from '../foundations/Wrap.js'
import { cn } from '../lib/cn.js'

export type SectionProps = Omit<ComponentProps<'section'>, 'children'> & {
  /** Screens tall on a desktop: 1, or 2 for a long list. The page is a stack of whole screens. */
  screens?: 1 | 2
  /** Screens on a phone, when stacking makes the content taller than on a desktop. */
  phoneScreens?: 1 | 2
  /**
   * Two screens as two SectionGroups, one screen each: row 1 the heading and the first group, row 2
   * the rest (no second heading). Implies screens={2}.
   */
  split?: boolean
  /** On a phone, keep a split section as two screens (default) or let it run as one when it is short. */
  phoneSplit?: boolean
  /** The page ground, or the lighter surface for one band in a run of sections. */
  ground?: 'main' | 'surface'
  /** Classes for the inner `.wrap`. */
  wrapClassName?: string
  /** The section's content, inside its `.wrap`. */
  children: ReactNode
}

/**
 * A page section (needs site.css): one or two screens tall, its heading at the same height on every
 * screen, one `.wrap` inside so every block shares the same two edges. Label it with
 * `aria-labelledby` pointing at its SectionHead's id. The `.wrap` is a flex column, so its children
 * stretch to its width: put a lone button or link in a ButtonRow (or give it `self-start`).
 */
export function Section({
  screens = 1,
  phoneScreens,
  split = false,
  phoneSplit = true,
  ground = 'main',
  className,
  wrapClassName,
  style,
  children,
  ...props
}: SectionProps) {
  const vars = {
    '--h': split ? 2 : screens,
    ...(phoneScreens ? { '--hm': phoneScreens } : {}),
    ...style,
  } as CSSProperties
  return (
    <section
      data-slot="section"
      className={cn(
        'section',
        split && 'g2',
        split && phoneSplit && 'g2m',
        ground === 'surface' && 'bg-surface',
        className,
      )}
      style={vars}
      {...props}
    >
      <Wrap className={wrapClassName}>{children}</Wrap>
    </section>
  )
}

/** One screen's part of a split Section: a column that can hand its leftover height to a SectionFill. */
export function SectionGroup({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('section-group', className)} {...props} />
}

/** The block that takes the height the screen leaves under the heading (a list that runs to the foot). */
export function SectionFill({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('section-fill', className)} {...props} />
}
