'use client'
import { useContext, type Key, type ReactNode } from 'react'
import {
  Menu as RACMenu,
  MenuItem as RACMenuItem,
  MenuSection as RACMenuSection,
  MenuTrigger as RACMenuTrigger,
  Popover as RACPopover,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { CheckIcon, MoreIcon } from '../lib/icons.js'
import { listItemStyles, surfaceStyles } from '../lib/surface.js'
import { Button, IconButton } from './Button.js'
import { ToggleButton } from './ToggleButton.js'
import { OverflowItem, type ToolbarEntry as Entry } from './Toolbar.js'

export type ToolbarActionProps = {
  /** Its key, unique in the toolbar. */
  id: string
  /** Its name: the button's words, or its screen-reader name with an `icon`; the More menu's words. */
  label: string
  /** Shows the icon alone in the row (the label still names it). */
  icon?: ReactNode
  /** Runs when it is pressed, in the row or in the More menu. */
  onAction?: () => void
  /** Greys it out: it can't be pressed, in the row or in the More menu. */
  isDisabled?: boolean
  /** Makes it a toggle (pressed or not); `onAction` flips it. A checkable item in the More menu. */
  isSelected?: boolean
  /** Never moves into the More menu. */
  keep?: boolean
  /** Classes for its button, merged with its own. */
  className?: string
}

/**
 * One control in a Toolbar: a button (text, or an icon with `label` as its name) or, with
 * `isSelected`, a toggle. In a Toolbar with `overflow="menu"` it moves into the More menu when the
 * row is too narrow.
 */
export function ToolbarAction({
  id,
  label,
  icon,
  onAction,
  isDisabled,
  isSelected,
  className,
}: ToolbarActionProps) {
  const item = useContext(OverflowItem)
  const shared = {
    'data-toolbar-item': item?.key ?? id,
    hidden: item?.hidden || undefined,
    isDisabled,
    className,
  }
  if (isSelected !== undefined)
    return icon ? (
      <ToggleButton
        {...shared}
        variant="ghost"
        size="sm"
        icon={icon}
        label={label}
        isSelected={isSelected}
        onChange={() => onAction?.()}
      />
    ) : (
      <ToggleButton
        {...shared}
        variant="ghost"
        size="sm"
        isSelected={isSelected}
        onChange={() => onAction?.()}
      >
        {label}
      </ToggleButton>
    )
  return icon ? (
    <IconButton {...shared} variant="ghost" size="sm" label={label} onPress={onAction}>
      {icon}
    </IconButton>
  ) : (
    <Button {...shared} variant="ghost" size="sm" onPress={onAction}>
      {label}
    </Button>
  )
}

/** Runs of toggles become checkable sections; separators split the runs, as in the row. */
function menuGroups(entries: Entry[]) {
  const groups: { toggles: boolean; actions: ToolbarActionProps[] }[] = []
  let split = true
  for (const entry of entries) {
    if (entry.kind === 'separator') {
      split = true
      continue
    }
    if (entry.kind !== 'action') continue
    const toggles = entry.props.isSelected !== undefined
    const last = groups[groups.length - 1]
    if (!last || split || last.toggles !== toggles) groups.push({ toggles, actions: [entry.props] })
    else last.actions.push(entry.props)
    split = false
  }
  return groups
}

function MoreMenu({ label, entries }: { label: string; entries: Entry[] }) {
  const groups = menuGroups(entries)
  const byId = new Map(groups.flatMap((g) => g.actions.map((a) => [a.id, a] as const)))
  const flip = (keys: 'all' | Set<Key>, actions: ToolbarActionProps[]) => {
    if (keys === 'all') return
    for (const action of actions) if (keys.has(action.id) !== !!action.isSelected) action.onAction?.()
  }
  return (
    <RACMenuTrigger>
      <IconButton data-slot="toolbar-more" label={label} variant="ghost" size="sm" className="ml-auto">
        <MoreIcon className="size-4" />
      </IconButton>
      <RACPopover
        data-slot="popover"
        placement="bottom end"
        offset={6}
        className={cn(surfaceStyles, 'min-w-[min(12rem,calc(100vw-2rem))]')}
      >
        <RACMenu
          aria-label={label}
          onAction={(key) => {
            // toggles run from their section's selection change, which React Aria also sends
            const action = byId.get(String(key))
            if (action && action.isSelected === undefined) action.onAction?.()
          }}
          className="max-h-[inherit] overflow-auto p-1 outline-none"
        >
          {groups.map((group, index) => (
            <RACMenuSection
              key={group.actions[0]?.id ?? index}
              selectionMode={group.toggles ? 'multiple' : undefined}
              selectedKeys={
                group.toggles ? group.actions.filter((a) => a.isSelected).map((a) => a.id) : undefined
              }
              onSelectionChange={group.toggles ? (keys) => flip(keys, group.actions) : undefined}
              className={cn(index > 0 && 'mt-1 border-t border-line pt-1')}
            >
              {group.actions.map((action) => (
                <RACMenuItem
                  key={action.id}
                  id={action.id}
                  textValue={action.label}
                  isDisabled={action.isDisabled}
                  className={listItemStyles}
                >
                  {({ isSelected, selectionMode }) => (
                    <>
                      {selectionMode !== 'none' ? (
                        <span className="grid size-4 shrink-0 place-items-center">
                          {isSelected ? <CheckIcon className="size-4 text-action" /> : null}
                        </span>
                      ) : null}
                      {action.icon ? (
                        <span className="grid size-4 shrink-0 place-items-center text-muted [&>svg]:size-4">
                          {action.icon}
                        </span>
                      ) : null}
                      <span className="flex-1 truncate">{action.label}</span>
                    </>
                  )}
                </RACMenuItem>
              ))}
            </RACMenuSection>
          ))}
        </RACMenu>
      </RACPopover>
    </RACMenuTrigger>
  )
}

// Toolbar reaches the More menu through this, so the menu ships only with ToolbarAction
ToolbarAction.moreMenu = MoreMenu
