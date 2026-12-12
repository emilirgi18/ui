'use client'
import { createContext, useContext } from 'react'
import {
  Group as RACGroup,
  Separator as RACSeparator,
  Toolbar as RACToolbar,
  type GroupProps,
  type SeparatorProps,
  type ToolbarProps as RACToolbarProps,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { composeClass } from '../lib/compose.js'

export type ToolbarProps = RACToolbarProps

/** The toolbar's direction, so a separator can run across it. React Aria's toolbar does not pass it on. */
const ToolbarOrientation = createContext<'horizontal' | 'vertical'>('horizontal')

/**
 * A row of controls that the arrow keys move through (React Aria's toolbar). Name it with
 * `aria-label`. Wider than its box, it wraps onto a second line.
 */
export function Toolbar({ className, orientation = 'horizontal', children, ...props }: ToolbarProps) {
  return (
    <ToolbarOrientation.Provider value={orientation}>
      <RACToolbar
        data-slot="toolbar"
        orientation={orientation}
        {...props}
        className={composeClass(
          className,
          'flex flex-wrap items-center gap-1 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
        )}
      >
        {children}
      </RACToolbar>
    </ToolbarOrientation.Provider>
  )
}

/** Controls that belong together inside a Toolbar, named with `aria-label`. */
export function ToolbarGroup({ className, ...props }: GroupProps) {
  return (
    <RACGroup
      data-slot="toolbar-group"
      role="group"
      {...props}
      className={composeClass(className, 'flex items-center gap-1 [[data-orientation=vertical]_&]:flex-col')}
    />
  )
}

/** A 1px line between groups; it runs across the toolbar's direction. */
export function ToolbarSeparator({ className, ...props }: Omit<SeparatorProps, 'orientation'>) {
  const orientation = useContext(ToolbarOrientation) === 'vertical' ? 'horizontal' : 'vertical'
  return (
    <RACSeparator
      data-slot="toolbar-separator"
      data-orientation={orientation}
      orientation={orientation}
      {...props}
      className={cn(
        'shrink-0 border-0 bg-line',
        orientation === 'vertical' ? 'mx-1 w-px self-stretch' : 'my-1 h-px w-full',
        className,
      )}
    />
  )
}
