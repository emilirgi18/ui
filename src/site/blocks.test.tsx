import { act, render, screen, within } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { AppFrame } from './AppFrame.js'
import { ComparisonTable } from './ComparisonTable.js'
import { FAQ } from './FAQ.js'
import { FeatureGrid } from './FeatureGrid.js'
import { Hours } from './Hours.js'
import type { Week } from './opening-hours.js'
import { LogoRow } from './LogoRow.js'
import { PeopleRow } from './PeopleRow.js'
import { PhotoBand } from './PhotoBand.js'
import { PhotoPair } from './PhotoPair.js'
import { Pricing } from './Pricing.js'
import { Quote } from './Quote.js'
import { Steps } from './Steps.js'

const photo = (alt: string) => ({ src: `/${alt || 'x'}.jpg`, alt, width: 800, height: 1000 })

/** A block sits under a section's h2. */
function InSection({ children }: { children: ReactNode }) {
  return (
    <main>
      <section aria-labelledby="t">
        <h2 id="t">Section</h2>
        {children}
      </section>
    </main>
  )
}

describe('page blocks', () => {
  it('FeatureGrid: a list of cards with h3 titles; a card with href is one link', async () => {
    const { container } = render(
      <InSection>
        <FeatureGrid
          layout="bento"
          items={[
            {
              id: 'a',
              title: 'Recurring invoices',
              text: 'Sent on the first.',
              visual: <img src="/a.png" alt="" />,
            },
            { id: 'b', title: 'Reminders', text: 'Polite, then firm.', href: '/reminders' },
            { id: 'c', title: 'Exports', text: 'CSV and PDF.' },
            { id: 'd', title: 'Teams', text: 'Ten seats.' },
          ]}
        />
      </InSection>,
    )
    const list = container.querySelector('ul[data-slot="feature-grid"]')!
    expect(within(list as HTMLElement).getAllByRole('listitem')).toHaveLength(4)
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(4)
    expect(screen.getByRole('link', { name: /Reminders/ })).toHaveAttribute('href', '/reminders')
    expect(container.querySelector('[data-slot="feature"]')!.className).toMatch(/lg:row-span-2/)
    await expectNoAxeViolations(container)
  })

  it('LogoRow and Steps: named logos; an ordered list whose big numbers stay silent', async () => {
    const { container } = render(
      <InSection>
        <LogoRow
          label="Teams that run on Komune"
          logos={[
            { name: 'Nordhaus', logo: '/nordhaus.svg', href: 'https://nordhaus.example' },
            { name: 'Kalda', logo: <svg viewBox="0 0 10 10" /> },
          ]}
        />
        <Steps
          items={[
            { id: '1', title: 'Connect the bank', text: 'Read-only.' },
            { id: '2', title: 'Import clients', text: 'From a CSV.' },
            { id: '3', title: 'Send the first invoice', text: 'In ten minutes.' },
          ]}
        />
      </InSection>,
    )
    expect(screen.getByRole('img', { name: 'Nordhaus' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Kalda' })).toBeInTheDocument()
    const steps = container.querySelector('ol[data-slot="steps"]')!
    expect(steps.querySelectorAll('li')).toHaveLength(3)
    expect(steps.querySelector('[aria-hidden="true"]')).toHaveTextContent('01')
    await expectNoAxeViolations(container)
  })

  it('Pricing: plan names as h3, the highlighted plan marked, actions as links', async () => {
    const { container } = render(
      <InSection>
        <Pricing
          plans={[
            {
              id: 'solo',
              name: 'Solo',
              price: '€0',
              features: ['One user'],
              action: { label: 'Start free', href: '/signup' },
            },
            {
              id: 'team',
              name: 'Team',
              price: '€12',
              period: 'per user a month',
              features: ['Ten users', 'Recurring invoices'],
              action: { label: 'Start a free trial', href: '/signup?plan=team' },
              highlight: 'Most teams pick this',
            },
          ]}
          note="Prices without VAT."
        />
      </InSection>,
    )
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(['Solo', 'Team'])
    const team = container.querySelector('[data-slot="plan"][data-highlight]')!
    expect(team).toHaveTextContent('Most teams pick this')
    expect(within(team as HTMLElement).getByRole('link', { name: 'Start a free trial' })).toHaveAttribute(
      'href',
      '/signup?plan=team',
    )
    await expectNoAxeViolations(container)
  })

  it('ComparisonTable: a real table in a focusable frame, ticks read as words', async () => {
    const { container } = render(
      <InSection>
        <ComparisonTable
          caption="Compare plans"
          hideCaption
          plans={['Starter', 'Team']}
          highlight={1}
          groups={[
            {
              id: 'invoicing',
              title: 'Invoicing',
              rows: [
                { feature: 'Recurring invoices', values: [false, true] },
                { feature: 'Users', values: ['1', '10'] },
              ],
            },
          ]}
        />
      </InSection>,
    )
    const frame = screen.getByRole('region', { name: 'Compare plans' })
    expect(frame).toHaveAttribute('tabindex', '0')
    const table = screen.getByRole('table', { name: 'Compare plans' })
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((c) => c.textContent),
    ).toEqual(['Starter', 'Team'])
    const row = within(table).getByRole('row', { name: /Recurring invoices/ })
    expect(row).toHaveTextContent('Recurring invoicesNot includedIncluded')
    expect(within(table).getByRole('columnheader', { name: 'Team' })).toHaveClass('bg-surface-2')
    await expectNoAxeViolations(container)
  })

  it('Quote, PeopleRow, photos, AppFrame and FAQ keep their semantics', async () => {
    const { container } = render(
      <InSection>
        <Quote
          text="We send invoices in ten minutes."
          name="Mari Tamm"
          role="Finance lead, Nordhaus"
          photo={photo('Mari Tamm')}
          figure={{ value: '−80%', label: 'time on invoicing' }}
        />
        <PeopleRow
          people={[
            { id: 'a', name: 'Kai Lepp', role: 'Engineer', photo: photo(''), href: '/team/kai' },
            { id: 'b', name: 'Eva Saar', role: 'Design', photo: photo('') },
          ]}
        />
        <PhotoPair split="wide-left" photos={[photo('The workshop'), photo('A finished chair')]} />
        <PhotoBand photo={photo('The coast at dawn')} />
        <AppFrame url="app.komune.example/invoices">
          <img src="/screen.png" alt="The invoice list" />
        </AppFrame>
        <FAQ
          items={[
            { id: 'refunds', question: 'Can I get a refund?', answer: <p>Within 30 days.</p> },
            { id: 'export', question: 'Can I export?', answer: <p>CSV and PDF.</p> },
          ]}
        />
      </InSection>,
    )
    const quote = container.querySelector('figure[data-slot="quote"]')!
    expect(quote.querySelector('blockquote')).toHaveTextContent('We send invoices in ten minutes.')
    expect(quote.querySelector('figcaption')).toHaveTextContent('Mari TammFinance lead, Nordhaus')
    expect(screen.getByRole('link', { name: 'Kai Lepp Engineer' })).toHaveAttribute('href', '/team/kai')
    expect(container.querySelector('[data-slot="photo-pair"] [class*="sm:col-span-7"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="photo-band"]')).toHaveClass('w-screen')
    expect(container.querySelector('[data-slot="app-frame"] > [aria-hidden="true"]')).toHaveTextContent(
      'app.komune.example/invoices',
    )
    expect(document.getElementById('refunds')).toHaveTextContent('Can I get a refund?Within 30 days.')
    await expectNoAxeViolations(container)
  })
})

describe('Hours', () => {
  afterEach(() => {
    vi.useRealTimers()
  })
  const week: Week = { mon: [['08:00', '18:00']], tue: [['08:00', '18:00']], sun: 'closed' }
  const props = { timeZone: 'Europe/Tallinn', week }

  it('renders the week alone on the server, keeping the status line', () => {
    const html = renderToString(<Hours {...props} />)
    expect(html).toContain('data-slot="hours-status"')
    expect(html).not.toContain('Open now')
    expect(html).not.toContain('aria-current')
    expect(html).toContain('Monday')
  })

  it('marks today and says open until closing, then updates on the minute', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] })
    vi.setSystemTime(new Date('2026-12-14T15:59:30Z')) // Monday 17:59:30 in Tallinn
    const { container } = render(<Hours {...props} />)
    const status = container.querySelector('[data-slot="hours-status"]')!
    expect(status).toHaveTextContent('Open now · closes at 18:00')
    expect(screen.getByRole('row', { name: /Monday/ })).toHaveAttribute('aria-current', 'date')
    expect(screen.getByRole('row', { name: /Wednesday/ })).toHaveTextContent('Closed')

    act(() => {
      vi.advanceTimersByTime(30_000)
    })
    expect(status).toHaveTextContent('Closed · opens tomorrow at 08:00')
    vi.useRealTimers()
    await expectNoAxeViolations(container)
  })
})

describe('AppFrame on a phone', () => {
  it('draws a phone around the screen, without the address bar', async () => {
    const { container, rerender } = render(
      <AppFrame device="phone" url="app.komune.example">
        <img src="/screen.png" alt="The invoice list on a phone" width={390} height={844} />
      </AppFrame>,
    )
    const frame = container.querySelector('[data-slot="app-frame"]')!
    expect(frame).toHaveAttribute('data-device', 'phone')
    expect(frame).not.toHaveTextContent('app.komune.example')
    expect(screen.getByRole('img', { name: 'The invoice list on a phone' })).toBeInTheDocument()
    await expectNoAxeViolations(container)
    rerender(
      <AppFrame url="app.komune.example">
        <img src="/screen.png" alt="The invoice list" width={1440} height={900} />
      </AppFrame>,
    )
    expect(container.querySelector('[data-slot="app-frame"]')).not.toHaveAttribute('data-device')
    expect(container.querySelector('[data-slot="app-frame"]')).toHaveTextContent('app.komune.example')
  })
})
