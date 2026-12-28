'use client'
import type { ReactNode } from 'react'
import {
  Button as RACButton,
  Label,
  Tag as RACTag,
  TagGroup as RACTagGroup,
  TagList,
  Text,
  composeRenderProps,
  type TagGroupProps as RACTagGroupProps,
  type TagListProps,
  type TagProps as RACTagProps,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { composeClass, focusRing } from '../lib/compose.js'
import { CloseIcon } from '../lib/icons.js'
import { safeHref } from '../lib/safe-href.js'

export type TagGroupProps<T extends object> = Omit<RACTagGroupProps, 'children'> & {
  /** The words above the tags; they name the group for screen readers. */
  label?: ReactNode
  /** Help under the tags. */
  description?: ReactNode
  /** The error text under the tags, shown whenever it is given. */
  errorMessage?: ReactNode
  /** The tags: `items` plus a render function, or static `Tag`s. */
  items?: Iterable<T>
  /** `Tag`s, or a function that draws one for each of `items`. */
  children: ReactNode | ((item: T) => ReactNode)
  /** What shows when there are no tags. */
  renderEmptyState?: TagListProps<T>['renderEmptyState']
}

/**
 * A wrapping row of tags under a label: filters, labels on a record. With `onRemove` each tag gets a
 * remove button, and Backspace or Delete removes the focused one. `selectionMode` makes them filter
 * chips. Arrow keys move between tags.
 */
export function TagGroup<T extends object>({
  label,
  description,
  errorMessage,
  items,
  children,
  renderEmptyState,
  className,
  ...props
}: TagGroupProps<T>) {
  return (
    <RACTagGroup data-slot="tag-group" {...props} className={cn('flex flex-col gap-1.5', className)}>
      {label ? <Label className="w-fit text-small font-medium text-ink">{label}</Label> : null}
      <TagList
        items={items}
        renderEmptyState={renderEmptyState}
        className="flex flex-wrap gap-2 data-empty:text-small data-empty:text-muted"
      >
        {children}
      </TagList>
      {description ? (
        <Text slot="description" className="text-small text-muted">
          {description}
        </Text>
      ) : null}
      {errorMessage ? (
        <Text slot="errorMessage" className="text-small text-danger">
          {errorMessage}
        </Text>
      ) : null}
    </RACTagGroup>
  )
}

export type TagProps = Omit<RACTagProps, 'children'> & {
  /** The tag's words. */
  children: ReactNode
  /** The remove button's name; React Aria's own ("Remove" and the tag, translated) if left out. */
  removeLabel?: string
}

/** One tag. Its text is what screen readers and typeahead use; set `textValue` when it holds more. */
export function Tag({ children, removeLabel, href, className, ...props }: TagProps) {
  const textValue = props.textValue ?? (typeof children === 'string' ? children : undefined)
  return (
    <RACTag
      data-slot="tag"
      textValue={textValue}
      {...props}
      href={safeHref(href)}
      className={composeClass(
        className,
        cn(
          'inline-flex h-8 items-center gap-1 rounded-full border border-line-strong bg-surface px-3 text-small text-ink',
          'pointer-coarse:h-11 data-[href]:cursor-pointer data-selection-mode:cursor-pointer',
          'hovered:bg-surface-2',
          'data-selected:border-transparent data-selected:bg-ink data-selected:text-bg',
          'data-allows-removing:pr-1',
          'is-disabled:cursor-not-allowed is-disabled:opacity-50',
          focusRing,
        ),
      )}
    >
      {composeRenderProps(children, (children, { allowsRemoving }) => (
        <>
          <span className="truncate">{children}</span>
          {allowsRemoving ? (
            <RACButton
              slot="remove"
              data-slot="tag-remove"
              {...(removeLabel ? { 'aria-label': removeLabel } : {})}
              className={cn(
                'grid size-6 cursor-pointer place-items-center rounded-full text-current opacity-70',
                // 36px to see on a touch screen, 44px to hit: the extra lies in the tag's padding
                'touch-target pointer-coarse:size-9 hovered:bg-ink/10 hovered:opacity-100',
                focusRing,
              )}
            >
              <CloseIcon className="size-3.5" />
            </RACButton>
          ) : null}
        </>
      ))}
    </RACTag>
  )
}
