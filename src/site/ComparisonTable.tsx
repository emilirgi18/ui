import type { ReactNode } from 'react'
import { VisuallyHidden } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { CheckIcon, MinusIcon } from '../lib/icons.js'

export type ComparisonRow = {
  feature: ReactNode
  /** One per plan: `true` included, `false` not, or text as given ("10", "Unlimited"). */
  values: (boolean | ReactNode)[]
}

export type ComparisonGroup = { id: string; title?: ReactNode; rows: ComparisonRow[] }

export type ComparisonTableProps = {
  /** The table's caption, and the scrolling frame's name. */
  caption: string
  /** Show the caption above the table, or keep it for screen readers only. */
  hideCaption?: boolean
  /** The plans' names, as column headers. */
  plans: ReactNode[]
  /** The index of the plan to set on a darker ground. */
  highlight?: number
  /** The rows, in groups with an optional title: each a feature and what every plan has of it. */
  groups: ComparisonGroup[]
  /** How a tick and a dash are read out, for another language. */
  labels?: { included?: string; notIncluded?: string }
  /** Classes for its root, merged with its own. */
  className?: string
}

/**
 * Plans against features in a real table: plans as column headers, features as row headers, a
 * group's title as a row across. On a phone it scrolls sideways inside its own frame, the feature
 * column held in place; the frame takes keyboard focus so arrow keys scroll it. Server-safe.
 */
export function ComparisonTable({
  caption,
  hideCaption,
  plans,
  highlight,
  groups,
  labels,
  className,
}: ComparisonTableProps) {
  const included = labels?.included ?? 'Included'
  const notIncluded = labels?.notIncluded ?? 'Not included'
  const lit = (index: number) => (index === highlight ? 'bg-surface-2' : undefined)
  const sticky = 'sticky left-0 z-10 bg-surface'
  return (
    <div
      role="region"
      aria-label={caption}
      tabIndex={0}
      data-slot="comparison-table"
      className={cn(
        'relative overflow-x-auto rounded-box border border-line bg-surface',
        focusRing,
        className,
      )}
    >
      <table className="w-full min-w-[40rem] border-collapse text-left text-body">
        <caption className={cn('px-6 pt-6 pb-2 text-left text-lead text-ink', hideCaption && 'sr-only')}>
          {caption}
        </caption>
        <thead>
          <tr className="border-b border-line-strong">
            <td className={cn(sticky, 'w-[38%] px-6 py-4')} />
            {plans.map((plan, index) => (
              <th key={index} scope="col" className={cn('px-4 py-4 text-center font-medium', lit(index))}>
                {plan}
              </th>
            ))}
          </tr>
        </thead>
        {groups.map((group) => (
          <tbody key={group.id}>
            {group.title ? (
              <tr className="border-b border-line">
                <th
                  scope="rowgroup"
                  colSpan={plans.length + 1}
                  className="px-6 pt-6 pb-2 text-small font-medium text-muted"
                >
                  <span className="sticky left-6">{group.title}</span>
                </th>
              </tr>
            ) : null}
            {group.rows.map((row, rowIndex) => (
              <tr key={rowIndex} className="border-b border-line last:border-b-0">
                <th scope="row" className={cn(sticky, 'px-6 py-3 font-normal')}>
                  {row.feature}
                </th>
                {plans.map((_, index) => {
                  const value = row.values[index]
                  return (
                    <td key={index} className={cn('px-4 py-3 text-center tabular-nums', lit(index))}>
                      {value === true ? (
                        <>
                          <CheckIcon className="mx-auto size-4 text-ink" />
                          <VisuallyHidden>{included}</VisuallyHidden>
                        </>
                      ) : value === false || value === undefined || value === null ? (
                        <>
                          <MinusIcon className="mx-auto size-4 text-muted" />
                          <VisuallyHidden>{notIncluded}</VisuallyHidden>
                        </>
                      ) : (
                        value
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  )
}
