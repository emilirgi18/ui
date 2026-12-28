'use client'
import { createContext, useContext } from 'react'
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

type TabsVariant = 'underline' | 'pills'
const TabsVariantContext = createContext<TabsVariant>('underline')

export type { TabsVariant }

/** Views of one thing, one at a time. Arrow keys move between tabs; Tab moves into the panel. */
export function Tabs({
  variant = 'underline',
  className,
  ...props
}: TabsProps & {
  /** `underline` (a bar under the chosen tab) or `pills` (the chosen tab on a tinted pill). */
  variant?: TabsVariant
}) {
  return (
    <TabsVariantContext.Provider value={variant}>
      <RACTabs
        data-slot="tabs"
        data-variant={variant}
        {...props}
        className={composeClass(className, 'flex flex-col gap-6 data-[orientation=vertical]:flex-row')}
      />
    </TabsVariantContext.Provider>
  )
}

const LIST = {
  // wraps: with large text the tabs take a second row rather than run past the edge
  underline:
    'flex flex-wrap gap-x-6 border-b border-line data-[orientation=vertical]:flex-col data-[orientation=vertical]:gap-1 data-[orientation=vertical]:border-b-0 data-[orientation=vertical]:border-l',
  pills: 'flex flex-wrap gap-1 data-[orientation=vertical]:flex-col',
} as const

/** The row of a Tabs' tabs (a column when vertical), drawn in the Tabs' `variant`. */
export function TabList<T extends object>({ className, ...props }: TabListProps<T>) {
  const variant = useContext(TabsVariantContext)
  return (
    <RACTabList
      data-slot="tab-list"
      data-variant={variant}
      {...props}
      className={composeClass(className, LIST[variant])}
    />
  )
}

const TAB = {
  underline: cn(
    'relative -mb-px py-3',
    'after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-transparent data-selected:after:bg-action',
    'focus-ring:rounded-[4px]',
  ),
  pills: cn(
    'flex min-h-9 items-center rounded-control px-3 pointer-coarse:min-h-11',
    'data-selected:bg-surface-2 data-selected:font-medium',
  ),
} as const

/** One tab in a TabList. Its `id` is the id of the TabPanel it shows. */
export function Tab({ className, ...props }: TabProps) {
  const variant = useContext(TabsVariantContext)
  return (
    <RACTab
      data-slot="tab"
      {...props}
      className={composeClass(
        className,
        cn(
          'cursor-pointer text-body text-muted outline-none',
          'hovered:text-ink data-selected:text-ink',
          'data-disabled:cursor-not-allowed data-disabled:opacity-50',
          focusRing,
          TAB[variant],
        ),
      )}
    />
  )
}

/** What shows while the Tab with the same `id` is selected. */
export function TabPanel({ className, ...props }: TabPanelProps) {
  return (
    <RACTabPanel
      {...props}
      data-slot="tab-panel"
      data-prose-text=""
      className={composeClass(className, cn('outline-none', focusRing, 'rounded-[4px]'))}
    />
  )
}
