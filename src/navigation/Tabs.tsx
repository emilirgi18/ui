'use client'
import {
  Tab as RACTab,
  TabList as RACTabList,
  TabPanel as RACTabPanel,
  Tabs as RACTabs,
  type TabListProps,
  type TabPanelProps,
  type TabProps,
  type TabsProps,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { composeClass, focusRing } from '../lib/compose.js'

/** Views of one thing, one at a time. Arrow keys move between tabs; Tab moves into the panel. */
export function Tabs({ className, ...props }: TabsProps) {
  return (
    <RACTabs
      data-slot="tabs"
      {...props}
      className={composeClass(className, 'flex flex-col gap-6 data-[orientation=vertical]:flex-row')}
    />
  )
}

export function TabList<T extends object>({ className, ...props }: TabListProps<T>) {
  return (
    <RACTabList
      {...props}
      className={composeClass(
        className,
        'flex gap-6 border-b border-line data-[orientation=vertical]:flex-col data-[orientation=vertical]:gap-1 data-[orientation=vertical]:border-b-0 data-[orientation=vertical]:border-l',
      )}
    />
  )
}

export function Tab({ className, ...props }: TabProps) {
  return (
    <RACTab
      data-slot="tab"
      {...props}
      className={composeClass(
        className,
        cn(
          'relative -mb-px cursor-pointer py-3 text-body text-muted outline-none',
          'hovered:text-ink data-selected:text-ink',
          'after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-transparent data-selected:after:bg-action',
          'data-disabled:cursor-not-allowed data-disabled:opacity-50',
          focusRing,
          'focus-ring:rounded-[4px]',
        ),
      )}
    />
  )
}

export function TabPanel({ className, ...props }: TabPanelProps) {
  return (
    <RACTabPanel
      {...props}
      className={composeClass(className, cn('outline-none', focusRing, 'rounded-[4px]'))}
    />
  )
}
