import type { ReactNode } from 'react'
import { Badge } from '../data/Badge.js'
import { buttonProps } from '../foundations/buttonStyles.js'
import { cn } from '../lib/cn.js'
import { CheckIcon } from '../lib/icons.js'
import type { FormAction } from './form-parts.js'
import { FormMessage } from './message.js'

export type PlanOption = {
  /** Posted as `plan`. */
  id: string
  name: ReactNode
  /** The price when there are no intervals: the app's text. */
  price?: ReactNode
  /** The price for each interval's id, when there are intervals: { monthly: '€12 a month', yearly: '€120 a year' }. */
  prices?: Readonly<Record<string, ReactNode>>
  description?: ReactNode
  features?: readonly ReactNode[]
  /** A word above it: "Most chosen". */
  badge?: ReactNode
}

export type PlanPickerLabels = {
  /** The plans' legend. */
  plans: string
  /** The intervals' legend. */
  interval: string
  /** On the plan in use. */
  current: string
  submit: string
}

const LABELS: PlanPickerLabels = {
  plans: 'Plan',
  interval: 'Billing',
  current: 'Current plan',
  submit: 'Change plan',
}

export type PlanPickerProps = {
  /** The plans to choose from, in the order shown. */
  plans: readonly PlanOption[]
  /** Up to four ways to pay, posted as `interval`; each plan shows its price for the chosen one. */
  intervals?: readonly { id: string; label: string }[]
  /** The way to pay chosen to start with, by its id; the first by default. */
  defaultInterval?: string
  /** The plan in use: marked, and chosen to start with. */
  current?: string
  /** Chosen to start with, when it isn't the current plan. */
  defaultPlan?: string
  /** Where it posts: `plan` and, with intervals, `interval`. */
  action: FormAction
  /** Where it posts with a URL `action`: post (the default) or get. */
  method?: 'post' | 'get'
  /** Hidden fields posted with it: a CSRF token, where to go next. */
  formFields?: ReactNode
  /** Your answer to the last post, under the button and announced. */
  message?: ReactNode
  /** `danger` shows the message as an error; `success` as done. */
  tone?: 'success' | 'danger'
  /** Its words, for another language: the groups' names, the current mark and the button. */
  labels?: Partial<PlanPickerLabels>
  /** For the ids inside. */
  id?: string
  /** Classes for its root, merged with its own. */
  className?: string
}

/**
 * Choose a plan (ADR-022 §7): native radio cards (`plan`) and, with `intervals`, a switch above
 * (`interval`) that shows each plan's price for it in CSS (account.css), so it works the same before
 * the script. Without `:has` support every price shows. Server-safe.
 */
export function PlanPicker({
  plans,
  intervals = [],
  defaultInterval,
  current,
  defaultPlan,
  action,
  method = 'post',
  formFields,
  message,
  tone,
  labels,
  id = 'plan-picker',
  className,
}: PlanPickerProps) {
  const text = { ...LABELS, ...labels }
  const ways = intervals.slice(0, 4)
  const startWay = Math.max(
    0,
    ways.findIndex((w) => w.id === defaultInterval),
  )
  const chosen = defaultPlan ?? current
  return (
    <form
      data-slot="plan-picker"
      action={action}
      method={typeof action === 'string' ? method : undefined}
      className={cn('flex flex-col gap-6', className)}
    >
      {formFields}
      {ways.length > 1 ? (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-small font-medium text-ink">{text.interval}</legend>
          <div className="inline-flex w-fit flex-wrap gap-1 rounded-control border border-line bg-surface-2 p-1">
            {ways.map((w, i) => (
              <label
                key={w.id}
                className="relative inline-flex h-9 cursor-pointer items-center rounded-[6px] px-4 text-small font-medium text-muted has-checked:bg-surface has-checked:text-ink has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus has-focus-visible:outline-solid pointer-coarse:h-11"
              >
                <input
                  type="radio"
                  name="interval"
                  value={w.id}
                  data-index={i}
                  defaultChecked={i === startWay}
                  className="absolute inset-0 m-0 size-full cursor-pointer appearance-none opacity-0"
                />
                {w.label}
              </label>
            ))}
          </div>
        </fieldset>
      ) : ways[0] ? (
        <input type="hidden" name="interval" value={ways[0].id} />
      ) : null}
      <fieldset>
        <legend className="mb-3 text-small font-medium text-ink">{text.plans}</legend>
        <div className="grid gap-4 md:grid-cols-[repeat(auto-fit,minmax(14rem,1fr))]">
          {plans.map((p) => {
            const name = `${id}-${p.id}`
            const isCurrent = p.id === current
            return (
              <label
                key={p.id}
                data-slot="plan-option"
                className="relative flex cursor-pointer flex-col gap-3 rounded-box border border-line bg-surface p-5 has-checked:border-action has-checked:ring-1 has-checked:ring-action"
              >
                <span className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="plan"
                    value={p.id}
                    required
                    defaultChecked={p.id === chosen}
                    aria-labelledby={name}
                    aria-describedby={`${name}-more`}
                    className="mt-1 size-4 shrink-0 cursor-pointer accent-(--color-action) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus focus-visible:outline-solid"
                  />
                  <span className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                    <span id={name} className="text-body font-semibold text-ink">
                      {p.name}
                    </span>
                    {isCurrent ? <Badge size="sm">{text.current}</Badge> : null}
                    {p.badge ? (
                      <Badge tone="action" size="sm">
                        {p.badge}
                      </Badge>
                    ) : null}
                  </span>
                </span>
                <span id={`${name}-more`} className="flex flex-col gap-3 pl-7">
                  <span className="flex flex-col text-lead font-medium text-ink">
                    {ways.length > 1 && p.prices
                      ? ways.map((w, i) => (
                          <span key={w.id} data-price={i}>
                            {p.prices?.[w.id]}
                          </span>
                        ))
                      : (p.price ?? (ways[0] ? p.prices?.[ways[0].id] : null))}
                  </span>
                  {p.description ? <span className="text-small text-muted">{p.description}</span> : null}
                  {p.features?.length ? (
                    <span className="flex flex-col gap-1.5 text-small text-ink">
                      {p.features.map((f, i) => (
                        <span key={i} className="flex items-start gap-2">
                          <CheckIcon className="mt-0.5 size-4 shrink-0 text-muted" />
                          <span>{f}</span>
                        </span>
                      ))}
                    </span>
                  ) : null}
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>
      <button type="submit" {...buttonProps({ variant: 'primary', className: 'w-fit max-sm:w-full' })}>
        {text.submit}
      </button>
      <FormMessage message={message} tone={tone} />
    </form>
  )
}
