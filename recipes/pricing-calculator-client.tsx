'use client'
/*
  The calculator's inputs and its total. The price rule is company.ts's `quote`: the cheapest plan
  for the team, plus bookings beyond it. The server renders the default total; the inputs work
  once the script runs (Slider posts no value, so there is no form to fall back to). The plans
  table beside it reads without a script.
*/
import { useState } from 'react'
import { NumberField, SegmentedControl, Slider } from '@emilirgi/ui'
import { count, euros, plans, quote } from './company'
import { Receipt, ReceiptLine } from './receipt'

type Period = 'monthly' | 'yearly'

export type PricingCalculatorProps = {
  defaultPeople?: number
  defaultBookings?: number
  defaultPeriod?: Period
}

const most = Math.max(...plans.map((plan) => plan.people))

export function PricingCalculator({
  defaultPeople = 3,
  defaultBookings = 800,
  defaultPeriod = 'monthly',
}: PricingCalculatorProps) {
  const [people, setPeople] = useState(defaultPeople)
  const [bookings, setBookings] = useState(defaultBookings)
  const [period, setPeriod] = useState<Period>(defaultPeriod)
  const q = quote(people, bookings, period)
  const months = period === 'yearly' ? 10 : 1
  const per = period === 'yearly' ? 'a year' : 'a month'
  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-start lg:gap-x-(--gutter)">
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <SegmentedControl
            aria-label="How you pay"
            aria-describedby="how-you-pay"
            items={[
              { id: 'monthly', label: 'Monthly' },
              { id: 'yearly', label: 'Yearly' },
            ]}
            selectedKey={period}
            onSelectionChange={(key) => setPeriod(key as Period)}
          />
          <p id="how-you-pay" className="text-small text-muted">
            A year costs ten months.
          </p>
        </div>
        <NumberField
          label="People who take bookings"
          description={`Up to ${most}. More? Write to us.`}
          value={people}
          onChange={(value) => setPeople(Number.isNaN(value) ? 1 : value)}
          minValue={1}
          maxValue={most}
        />
        <Slider
          label="Bookings in a busy month"
          value={bookings}
          onChange={(value) => setBookings(value as number)}
          minValue={0}
          maxValue={3000}
          step={100}
        />
      </div>
      <section
        aria-labelledby="your-price"
        className="rounded-panel border border-line bg-surface p-6 sm:p-8"
      >
        <h2 id="your-price" className="text-small text-muted">
          Your price
        </h2>
        <Receipt className="mt-6">
          <ReceiptLine
            label={`${q.plan.name}: up to ${q.plan.people} ${q.plan.people === 1 ? 'person' : 'people'}, ${count(q.plan.bookings)} bookings`}
            amount={euros(q.plan.monthly * months)}
          />
          <ReceiptLine
            label={q.extraBookings ? `${count(q.extraBookings)} more bookings` : 'No extra bookings'}
            amount={euros(q.extraCost)}
          />
        </Receipt>
        {/* the screen's one bright moment: the total, set large */}
        <p className="mt-8 flex flex-wrap items-baseline gap-x-3 border-t border-line pt-6">
          <span className="text-mega leading-none tabular-nums tracking-display-xl text-ink">
            {euros(q.total)}
          </span>
          <span className="text-lead text-muted">{per}, without VAT</span>
        </p>
        <p aria-live="polite" className="sr-only">
          {`${euros(q.total)} ${per}, on the ${q.plan.name} plan`}
        </p>
      </section>
    </div>
  )
}
