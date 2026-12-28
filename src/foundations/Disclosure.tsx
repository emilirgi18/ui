'use client'
import type { ReactNode } from 'react'
import {
  Button as RACButton,
  Disclosure as RACDisclosure,
  DisclosureGroup as RACDisclosureGroup,
  DisclosurePanel as RACDisclosurePanel,
  Heading as RACHeading,
  type DisclosureGroupProps as RACDisclosureGroupProps,
  type DisclosureProps as RACDisclosureProps,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { composeClass, focusRing } from '../lib/compose.js'
import { ChevronDownIcon } from '../lib/icons.js'

export type DisclosureProps = Omit<RACDisclosureProps, 'children'> & {
  /** The words on the button that opens it. */
  title: ReactNode
  /** The panel. */
  children: ReactNode
  /** The heading level the button sits in (the WAI-ARIA accordion pattern). */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  /**
   * Classes for the panel. A closed panel stays in the page so find-in-page can open it
   * (`hidden="until-found"`): padding, a border or a ground here would still show while it is
   * closed, so put those on an element inside the panel.
   */
  panelClassName?: string
}

/**
 * A section that opens and closes in place: a button inside a heading, and its panel. Enter or Space
 * toggles it. The closed panel stays in the page (`hidden="until-found"`), so the browser's find opens
 * it. Put several in a `DisclosureGroup` for an accordion.
 */
export function Disclosure({
  title,
  children,
  headingLevel = 3,
  className,
  panelClassName,
  ...props
}: DisclosureProps) {
  return (
    <RACDisclosure
      data-slot="disclosure"
      {...props}
      className={composeClass(className, 'group/disclosure border-b border-line')}
    >
      <RACHeading level={headingLevel} className="font-sans text-lead font-medium text-ink">
        <RACButton
          slot="trigger"
          data-slot="disclosure-trigger"
          className={cn(
            'flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 rounded-[4px] py-3 text-left',
            'is-disabled:cursor-not-allowed is-disabled:opacity-50',
            focusRing,
          )}
        >
          <span>{title}</span>
          <span
            data-slot="disclosure-chevron"
            className="grid size-6 shrink-0 place-items-center text-muted group-data-expanded/disclosure:rotate-180"
          >
            <ChevronDownIcon className="size-4" />
          </span>
        </RACButton>
      </RACHeading>
      <RACDisclosurePanel data-slot="disclosure-panel" className={cn('text-body text-ink', panelClassName)}>
        <div data-prose-text="" className="pb-5">
          {children}
        </div>
      </RACDisclosurePanel>
    </RACDisclosure>
  )
}

export type DisclosureGroupProps = RACDisclosureGroupProps

/**
 * An accordion: Disclosures that open one at a time (`allowsMultipleExpanded` lets several open).
 * Controlled with `expandedKeys` and `onExpandedChange`; each Disclosure's `id` is its key.
 */
export function DisclosureGroup({ className, ...props }: DisclosureGroupProps) {
  return (
    <RACDisclosureGroup
      data-slot="disclosure-group"
      {...props}
      className={composeClass(className, 'border-t border-line')}
    />
  )
}
