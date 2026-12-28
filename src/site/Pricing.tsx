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
  /**
   * The price shown when the switch is on Yearly (with `billing`), and where the button goes then.
   * Without it the plan shows `price` under both.
   */
  yearly?: { price: ReactNode; period?: ReactNode; href?: string }
  description?: ReactNode
  features: ReactNode[]
  action: { label: ReactNode; href: string }
  /** Marks the plan most people should pick, with this label: "Most teams pick this". */
  highlight?: ReactNode
}

export type PricingBilling = {
  /** For screen readers: what the two choices switch. */
  legend?: string
  monthly?: ReactNode
  yearly?: ReactNode
  /** A small tag read with the Yearly choice: "Two months free". */
  note?: ReactNode
  defaultPeriod?: 'monthly' | 'yearly'
}

type PricingBase = {
  /** One to four plans. One plan is a single wide card. */
  plans: PricingPlan[]
  /** One line under the plans: "Prices without VAT." */
  note?: ReactNode
  /** The items' heading level: 3 under the section's h2, 2 straight under the page's h1. */
  titleLevel?: 2 | 3 | 4
  /** Classes for its root, merged with its own. */
  className?: string
}

export type PricingProps = PricingBase &
  (
    | {
        /**
         * A monthly and yearly switch above the plans: two radio buttons, read by CSS, so it works
         * before the page's script runs. Leave it out for one price a plan.
         */
        billing?: undefined
        /** Unique on the page: it names the switch's radio group. Needed with `billing`. */
        id?: string
      }
    | {
        /**
         * A monthly and yearly switch above the plans: two radio buttons, read by CSS, so it works
         * before the page's script runs.
         */
        billing: PricingBilling
        /** Unique on the page: it names the switch's radio group. */
        id: string
      }
  )

type Period = 'monthly' | 'yearly'

const ACROSS = { 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4' } as const

function Price({ price, period, at }: { price: ReactNode; period?: ReactNode; at?: Period }) {
  return (
    <p data-slot="plan-price" data-period={at} className="flex flex-wrap items-baseline gap-x-2">
      <span className="text-h2 leading-none tracking-display text-ink tabular-nums">{price}</span>
      {period ? <span className="text-small text-muted">{period}</span> : null}
    </p>
  )
}

function BillingSwitch({ id, billing }: { id: string; billing: PricingBilling }) {
  const {
    legend = 'Billing period',
    monthly = 'Monthly',
    yearly = 'Yearly',
    note,
    defaultPeriod = 'monthly',
  } = billing
  const choices: [Period, ReactNode][] = [
    ['monthly', monthly],
    ['yearly', yearly],
  ]
  return (
    <fieldset data-slot="pricing-billing" className="min-w-0">
      <legend className="sr-only">{legend}</legend>
      <div className="inline-flex w-fit max-w-full gap-0.5 rounded-control border border-line-strong bg-surface-2 p-0.5">
        {choices.map(([period, label]) => (
          <label
            key={period}
            className={cn(
              // the tag wraps under its choice when a 320px phone has no room for both on one line
              'relative inline-flex min-h-10 min-w-0 cursor-pointer pointer-coarse:min-h-11 flex-wrap items-center justify-center gap-x-2 rounded-[6px] border border-transparent px-3 py-1 text-body font-medium whitespace-nowrap text-muted',
              'hover:text-ink has-checked:border-line-strong has-checked:bg-surface has-checked:text-ink has-checked:shadow-sm',
              'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus has-focus-visible:outline-solid',
            )}
          >
            <input
              type="radio"
              name={`${id}-billing`}
              value={period}
              data-billing={period}
              defaultChecked={period === defaultPeriod}
              className="sr-only"
            />
            {label}
            {/* a space, so the choice and its tag are read as two words */}
            {period === 'yearly' && note ? ' ' : null}
            {period === 'yearly' && note ? (
              <span className="rounded-full bg-surface-2 px-2 py-0.5 text-small text-ink">{note}</span>
            ) : null}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function PlanCard({
  plan,
  titleLevel,
  billing,
  single,
}: {
  plan: PricingPlan
  titleLevel: 2 | 3 | 4
  billing: boolean
  single: boolean
}) {
  const yearly = billing ? plan.yearly : undefined
  const button = (href: string, at?: Period) => (
    <ButtonLink
      key={at ?? 'one'}
      href={href}
      data-period={at}
      variant={plan.highlight ? 'primary' : 'secondary'}
      className={cn('mt-auto w-full', single && 'lg:mt-0 lg:w-fit')}
    >
      {plan.action.label}
    </ButtonLink>
  )
  const head = (
    <>
      <div className="flex flex-col gap-2">
        {plan.highlight ? <p className="text-small font-medium text-action">{plan.highlight}</p> : null}
        <Heading level={titleLevel} size="card">
          {plan.name}
        </Heading>
        {plan.description ? <p className="text-body text-muted">{plan.description}</p> : null}
      </div>
      {yearly ? (
        <>
          <Price price={plan.price} period={plan.period} at="monthly" />
          <Price price={yearly.price} period={yearly.period ?? plan.period} at="yearly" />
        </>
      ) : (
        <Price price={plan.price} period={plan.period} />
      )}
    </>
  )
  const features = (
    <ul
      className={cn(
        'flex flex-col border-t border-line',
        single &&
          'lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:block lg:columns-2 lg:gap-x-(--gutter) lg:self-start lg:border-t-0',
      )}
    >
      {plan.features.map((feature, index) => (
        <li
          key={index}
          className={cn(
            'flex gap-2.5 border-b border-line py-2.5 text-body',
            single && 'lg:break-inside-avoid lg:border-t lg:border-b-0',
          )}
        >
          <CheckIcon className="mt-1 size-4 shrink-0 text-ink" />
          <span>{feature}</span>
        </li>
      ))}
    </ul>
  )
  const buttons = yearly?.href
    ? [button(plan.action.href, 'monthly'), button(yearly.href, 'yearly')]
    : button(plan.action.href)
  return (
    <li
      data-slot="plan"
      data-highlight={plan.highlight ? '' : undefined}
      className={cn(
        'flex flex-col gap-6 rounded-box border bg-surface p-6 sm:p-8',
        plan.highlight ? 'border-2 border-action' : 'border-line',
        single && 'lg:grid lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-(--gutter) lg:gap-y-8 lg:p-12',
      )}
    >
      {single ? (
        <>
          <div className="flex flex-col gap-6 lg:col-span-5">{head}</div>
          {features}
          <div className="flex flex-col lg:col-span-5 lg:row-start-2">{buttons}</div>
        </>
      ) : (
        <>
          {head}
          {features}
          {buttons}
        </>
      )}
    </li>
  )
}

/**
 * Plans side by side from 1024px, equal heights, their buttons lined up at the foot; stacked in the
 * same order below. One plan is a single wide card: its price and button beside its features.
 * `billing` adds a monthly and yearly switch made of two radio buttons that site.css reads, so the
 * part stays server-safe and the switch works before the page's script runs. Server-safe.
 */
export function Pricing({ plans, note, titleLevel = 3, className, ...rest }: PricingProps) {
  const billing = rest.billing !== undefined
  const single = plans.length === 1
  const across = ACROSS[Math.min(Math.max(plans.length, 2), 4) as 2 | 3 | 4]
  return (
    <div
      data-slot="pricing"
      data-plans={single ? '1' : undefined}
      className={cn('flex flex-col gap-5', className)}
    >
      {rest.billing !== undefined ? <BillingSwitch id={rest.id} billing={rest.billing} /> : null}
      <ul
        className={cn(
          'grid gap-(--card-gap)',
          !single && plans.length % 2 === 0 && 'md:grid-cols-2',
          !single && across,
        )}
      >
        {plans.map((plan) => (
          <PlanCard key={plan.id} plan={plan} titleLevel={titleLevel} billing={billing} single={single} />
        ))}
      </ul>
      {note ? <p className="text-small text-muted">{note}</p> : null}
    </div>
  )
}
