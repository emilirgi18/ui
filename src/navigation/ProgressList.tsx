'use client'
import type { ReactNode } from 'react'
import {
  ProgressList as RACProgressList,
  ProgressListItem as RACProgressListItem,
  ProgressListItemContent,
  type Key,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { CheckIcon } from '../lib/icons.js'

export type ProgressListProps = {
  /** The step under way; the ones before it are done. */
  currentStep: Key
  /** `vertical` (default), or `horizontal` from 768px (vertical under it). */
  orientation?: 'vertical' | 'horizontal'
  /** Its name for screen readers ('Order 1042'), when nothing on the page names it. */
  'aria-label'?: string
  /** The id of a heading on the page that names it. */
  'aria-labelledby'?: string
  /** `ProgressListItem`s, in order. */
  children: ReactNode
  /** Classes for the list, merged with its own. */
  className?: string
}

/**
  Where a process stands, read-only: an order, an application. Steps before `currentStep` show a
  check and read as completed; the current one is marked; later ones are muted.
*/
export function ProgressList({
  currentStep,
  orientation = 'vertical',
  className,
  children,
  ...props
}: ProgressListProps) {
  return (
    <RACProgressList
      data-slot="progress-list"
      data-orientation={orientation}
      {...props}
      selectedKey={currentStep}
      className={cn('group flex flex-col', orientation === 'horizontal' && 'md:flex-row md:gap-6', className)}
    >
      {children}
    </RACProgressList>
  )
}

export type ProgressListItemProps = {
  /** Its key, which `currentStep` names. */
  id: Key
  /** The step's name. */
  title: ReactNode
  /** A line under the title. */
  description?: ReactNode
  /** When it happened or is due: "10:24", "Tomorrow". */
  time?: ReactNode
  /** Classes for the step, merged with its own. */
  className?: string
}

/** One step of a ProgressList. */
export function ProgressListItem({ id, title, description, time, className }: ProgressListItemProps) {
  return (
    <RACProgressListItem
      id={id}
      data-slot="progress-list-item"
      className={cn(
        'group/item relative flex min-w-0 gap-3 pb-6 last:pb-0',
        // the line down to the next step
        'before:absolute before:top-8 before:bottom-1 before:left-3.5 before:w-px before:bg-line last:before:hidden',
        'data-completed:before:bg-ink',
        'group-data-[orientation=horizontal]:md:flex-1 group-data-[orientation=horizontal]:md:pb-0 group-data-[orientation=horizontal]:md:before:hidden',
        className,
      )}
    >
      {({ isCompleted, isCurrent, stepNumber }) => (
        <ProgressListItemContent className="flex min-w-0 gap-3">
          <span
            aria-hidden="true"
            className={cn(
              'grid size-7 shrink-0 place-items-center rounded-full border text-small tabular-nums',
              isCurrent
                ? 'border-transparent bg-action text-action-ink'
                : isCompleted
                  ? 'border-ink bg-ink text-bg'
                  : 'border-line-strong bg-surface text-muted',
            )}
          >
            {isCompleted ? <CheckIcon className="size-3.5" /> : stepNumber}
          </span>
          <span className="flex min-w-0 flex-col gap-0.5 pt-0.5">
            <span
              className={cn(
                'text-body',
                isCurrent ? 'font-medium text-ink' : isCompleted ? 'text-ink' : 'text-muted',
              )}
            >
              {title}
            </span>
            {/* spaces keep the words apart in the step's spoken name */}
            {description ? ' ' : null}
            {description ? <span className="text-small text-muted">{description}</span> : null}
            {time ? ' ' : null}
            {time ? <span className="text-small text-muted tabular-nums">{time}</span> : null}
          </span>
        </ProgressListItemContent>
      )}
    </RACProgressListItem>
  )
}
