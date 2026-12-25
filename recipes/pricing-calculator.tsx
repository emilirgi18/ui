/*
  Pricing calculator: a month's price from the team and the bookings, beside the plans.
  Parts: SegmentedControl, NumberField, Slider (in pricing-calculator-client.tsx), Pricing, Heading.
  Bring along: company.ts (the plans and the price rule), shell.tsx, receipt.tsx,
  pricing-calculator-client.tsx. The page is server-safe; the calculator is a client file.
*/
import { Heading, Text, Wrap } from '@emilirgi/ui'
import { Pricing } from '@emilirgi/ui/site'
import { count, euros, pages, plans } from './company'
import { PricingCalculator } from './pricing-calculator-client'
import { SitePage } from './shell'

export function PricingCalculatorPage() {
  return (
    <SitePage current="pricing" trail={[pages.pricing, pages.calculator]}>
      <Wrap className="pt-8 pb-24">
        <Heading level={1}>What Fernlow costs your studio</Heading>
        <Text size="lead" measure className="mt-4">
          Pick your team and how many bookings you take in a busy month. Every plan has invoices, reminders
          and booking pages.
        </Text>
        <div className="mt-12">
          <PricingCalculator />
        </div>
        <Heading level={2} size="h3" className="mt-24">
          The plans
        </Heading>
        <Pricing
          className="mt-6"
          note="Prices without VAT. A year costs ten months. More bookings cost €2 for each 100 started."
          plans={plans.map((plan) => ({
            id: plan.id,
            name: plan.name,
            price: euros(plan.monthly),
            period: 'a month',
            description: plan.for,
            features: [
              plan.people === 1 ? 'One person' : `Up to ${plan.people} people`,
              `${count(plan.bookings)} bookings a month`,
              'Invoices, reminders and booking pages',
            ],
            action: { label: 'Start a free month', href: `${pages.start.href}?plan=${plan.id}` },
          }))}
        />
      </Wrap>
    </SitePage>
  )
}
