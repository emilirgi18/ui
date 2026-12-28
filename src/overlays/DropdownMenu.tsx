'use client'
import type { ReactElement, ReactNode } from 'react'
import {
  Collection,
  Header,
  Keyboard,
  Menu,
  MenuItem as RACMenuItem,
  MenuSection as RACMenuSection,
  MenuTrigger as RACMenuTrigger,
  Popover as RACPopover,
  Separator,
  SubmenuTrigger as RACSubmenuTrigger,
  composeRenderProps,
  type MenuItemProps as RACMenuItemProps,
  type MenuProps,
  type MenuSectionProps as RACMenuSectionProps,
  type PopoverProps,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { composeClass } from '../lib/compose.js'
import { CheckIcon, ChevronRightIcon } from '../lib/icons.js'
import { listItemStyles, surfaceStyles } from './styles.js'

export type DropdownMenuProps<T extends object> = MenuProps<T> & {
  /** Where the menu opens against its trigger, 'bottom start' by default. */
  placement?: PopoverProps['placement']
  /** Classes for the floating box. */
  popoverClassName?: string
}

/**
 * A menu of actions that opens from a button. Put the Button and the DropdownMenu in a `MenuTrigger`.
 * Arrow keys move, typing jumps, Enter acts, Escape closes and focus returns to the button.
 */
export function DropdownMenu<T extends object>({
  placement = 'bottom start',
  popoverClassName,
  className,
  ...props
}: DropdownMenuProps<T>) {
  return (
    <RACPopover
      data-slot="popover"
      placement={placement}
      offset={6}
      // 12rem at most the screen less its margins: at 200% text 12rem alone is 384px
      className={cn(surfaceStyles, 'min-w-[min(12rem,calc(100vw-2rem))]', popoverClassName)}
    >
      <Menu
        {...props}
        className={composeClass(className, 'max-h-[inherit] overflow-auto p-1 outline-none')}
      />
    </RACPopover>
  )
}

export type MenuItemProps = RACMenuItemProps & {
  /** A destructive action, in the danger colour. */
  tone?: 'default' | 'danger'
  /** A shortcut shown on the right, e.g. "⌘E". Display only: wire the keys yourself. */
  shortcut?: string
  /** A small icon before the label. */
  icon?: ReactNode
}

/**
 * One action in a DropdownMenu: its label, an optional icon and shortcut, a check when the menu
 * selects, a chevron when it opens a submenu. `tone="danger"` marks a destructive action.
 */
export function MenuItem({ tone = 'default', shortcut, icon, className, children, ...props }: MenuItemProps) {
  const textValue = props.textValue ?? (typeof children === 'string' ? children : undefined)
  return (
    <RACMenuItem
      data-slot="menu-item"
      textValue={textValue}
      {...props}
      className={composeClass(
        className,
        cn(listItemStyles, tone === 'danger' && 'text-danger data-focused:bg-danger/10'),
      )}
    >
      {composeRenderProps(children, (children, { isSelected, selectionMode, hasSubmenu }) => (
        <>
          {selectionMode !== 'none' ? (
            <span className="grid size-4 shrink-0 place-items-center">
              {isSelected ? <CheckIcon className="size-4 text-action" /> : null}
            </span>
          ) : null}
          {icon ? (
            <span className="grid size-4 shrink-0 place-items-center text-muted [&>svg]:size-4">{icon}</span>
          ) : null}
          <span className="flex-1 truncate">{children}</span>
          {shortcut ? <Keyboard className="ml-6 font-sans text-small text-muted">{shortcut}</Keyboard> : null}
          {hasSubmenu ? <ChevronRightIcon className="size-4 text-muted" /> : null}
        </>
      ))}
    </RACMenuItem>
  )
}

export type MenuSectionProps<T extends object> = Omit<RACMenuSectionProps<T>, 'children'> & {
  /** A heading over the group. */
  title?: ReactNode
  /** Its MenuItems, or a function that draws one for each of `items`. */
  children: ReactNode | ((item: T) => ReactElement)
}

/** A group of items, with an optional title. */
export function MenuSection<T extends object>({
  title,
  items,
  children,
  className,
  ...props
}: MenuSectionProps<T>) {
  return (
    <RACMenuSection {...props} className={cn('pt-1 first:pt-0', className)}>
      {title ? (
        <Header className="px-2.5 pb-1 pt-1.5 text-label font-medium text-muted">{title}</Header>
      ) : null}
      <Collection items={items}>{children}</Collection>
    </RACMenuSection>
  )
}

/** A hairline between groups of a DropdownMenu's items. */
export function MenuSeparator() {
  return <Separator className="mx-1 my-1 h-px border-0 bg-line" />
}

/** Wraps a trigger (a Button) and its DropdownMenu. React Aria's MenuTrigger. */
export const MenuTrigger = RACMenuTrigger
/** Wraps a MenuItem and the DropdownMenu it opens. React Aria's SubmenuTrigger. */
export const SubmenuTrigger = RACSubmenuTrigger
