import type { ReactNode } from 'react'
import { ButtonLink } from '../foundations/Button.js'
import { Heading } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'
import { CheckIcon } from '../lib/icons.js'

export type PricingPlan = {
  id: string
  name: ReactNode
  /** Formatted by the page, currency and tax included as it should read: "€12". */
  price: ReactNode
  /** "per user a month" */
  period?: ReactNode
  description?: ReactNode
  features: ReactNode[]
  action: { label: ReactNode; href: string }
  /** Marks the plan most people should pick, with this label: "Most teams pick this". */
  highlight?: ReactNode
}

export type PricingProps = {
  /** Two to four plans. */
  plans: PricingPlan[]
  /** One line under the plans: "Prices without VAT." */
  note?: ReactNode
  titleLevel?: 3 | 4
  className?: string
}

const ACROSS = { 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4' } as const

/**
 * Plans side by side from 1024px, equal heights, their buttons lined up at the foot; stacked in the
 * same order below. No monthly and yearly switch inside: swap `plans` from a SegmentedControl.
 * Server-safe.
 */
export function Pricing({ plans, note, titleLevel = 3, className }: PricingProps) {
  const across = ACROSS[Math.min(Math.max(plans.length, 2), 4) as 2 | 3 | 4]
  return (
    <div data-slot="pricing" className={cn('flex flex-col gap-5', className)}>
      <ul className={cn('grid gap-(--card-gap)', plans.length % 2 === 0 && 'md:grid-cols-2', across)}>
        {plans.map((plan) => (
          <li
            key={plan.id}
            data-slot="plan"
            data-highlight={plan.highlight ? '' : undefined}
            className={cn(
              'flex flex-col gap-6 rounded-box border bg-surface p-6 sm:p-8',
              plan.highlight ? 'border-2 border-action' : 'border-line',
            )}
          >
            <div className="flex flex-col gap-2">
              {plan.highlight ? <p className="text-small font-medium text-action">{plan.highlight}</p> : null}
              <Heading level={titleLevel} size="card">
                {plan.name}
              </Heading>
              {plan.description ? <p className="text-body text-muted">{plan.description}</p> : null}
            </div>
            <p className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-h2 leading-none tracking-display text-ink tabular-nums">
                {plan.price}
              </span>
              {plan.period ? <span className="text-small text-muted">{plan.period}</span> : null}
            </p>
            <ul className="flex flex-col border-t border-line">
              {plan.features.map((feature, index) => (
                <li key={index} className="flex gap-2.5 border-b border-line py-2.5 text-body">
                  <CheckIcon className="mt-1 size-4 shrink-0 text-ink" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <ButtonLink
              href={plan.action.href}
              variant={plan.highlight ? 'primary' : 'secondary'}
              className="mt-auto w-full"
            >
              {plan.action.label}
            </ButtonLink>
          </li>
        ))}
      </ul>
      {note ? <p className="text-small text-muted">{note}</p> : null}
    </div>
  )
}
