import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { FeatureGrid } from './FeatureGrid.js'
import { FeatureRows } from './FeatureRows.js'
import { FigureBand } from './FigureBand.js'
import { Quote } from './Quote.js'
import { QuoteRow } from './QuoteRow.js'
import { SectionHead } from './SectionHead.js'
import { Steps } from './Steps.js'

const logo = <img src="/nordhaus.svg" alt="Nordhaus" />

describe('feature sections', () => {
  it('FeatureGrid list: no card boxes; a linked item links its title', async () => {
    const { container } = render(
      <FeatureGrid
        layout="list"
        items={[
          { id: 'a', title: 'Send from your address', text: 'Clients see your name.' },
          { id: 'b', title: 'Your accountant’s format', text: 'One file a month.', href: '/export' },
          { id: 'c', title: 'Approvals', text: 'A second look.' },
        ]}
      />,
    )
    const grid = container.querySelector('[data-slot="feature-grid"]')
    expect(grid).toHaveAttribute('data-layout', 'list')
    expect(within(grid as HTMLElement).getAllByRole('listitem')).toHaveLength(3)
    expect(container.querySelector('[data-slot="card"], [data-slot="link-card"]')).toBeNull()
    const link = screen.getByRole('link', { name: 'Your accountant’s format' })
    expect(link).toHaveAttribute('href', '/export')
    expect(screen.getByRole('heading', { level: 3, name: 'Your accountant’s format' })).toContainElement(link)
    await expectNoAxeViolations(container)
  })

  it('FeatureRows: words before the picture in reading order, the picture switching sides', async () => {
    const { container } = render(
      <FeatureRows
        items={['One', 'Two', 'Three'].map((title) => ({
          id: title,
          title,
          text: `${title} line`,
          visual: <img src="/p.jpg" alt={`${title} picture`} />,
        }))}
      />,
    )
    const rows = container.querySelectorAll('[data-slot="feature-row"]')
    expect([...rows].map((r) => r.getAttribute('data-visual-side'))).toEqual(['start', 'end', 'start'])
    const first = rows[0] as HTMLElement
    const heading = within(first).getByRole('heading', { level: 3, name: 'One' })
    const picture = within(first).getByRole('img', { name: 'One picture' })
    expect(heading.compareDocumentPosition(picture) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    render(<FeatureRows start="text" items={[{ id: 'x', title: 'X', visual: <span /> }]} />)
    expect(document.querySelectorAll('[data-slot="feature-row"]')[3]).toHaveAttribute(
      'data-visual-side',
      'end',
    )
    await expectNoAxeViolations(container)
  })

  it('FigureBand: a description list, each label the term and its figure the detail', async () => {
    const { container } = render(
      <FigureBand
        items={[
          { id: 'a', value: '2,140', label: 'teams sending invoices' },
          { id: 'b', value: '11 days', label: 'average time to be paid' },
          { id: 'c', value: '−42%', label: 'late payments' },
        ]}
      />,
    )
    const terms = screen.getAllByRole('term')
    const details = screen.getAllByRole('definition')
    expect(terms.map((t) => t.textContent)).toEqual([
      'teams sending invoices',
      'average time to be paid',
      'late payments',
    ])
    expect(details.map((d) => d.textContent)).toEqual(['2,140', '11 days', '−42%'])
    expect(container.querySelector('dl')).toHaveClass('lg:grid-cols-3')
    await expectNoAxeViolations(container)
  })

  it('SectionHead centred: the aside goes under the intro', () => {
    const { container } = render(
      <SectionHead
        id="how"
        title="Four steps"
        intro="Before lunch."
        aside={<a href="/start">Start</a>}
        align="centre"
      />,
    )
    const head = container.querySelector('[data-slot="section-head"]')
    expect(head).toHaveAttribute('data-align', 'centre')
    expect(head).toHaveClass('items-center', 'text-center')
    expect(head).not.toHaveClass('lg:flex-row')
    expect(screen.getByRole('heading', { level: 2 })).toHaveAttribute('id', 'how')
  })

  it('Steps joined: an ordered list whose marks are hidden from screen readers', async () => {
    const { container } = render(
      <Steps
        variant="line"
        items={[
          { id: '1', title: 'Connect the bank' },
          { id: '2', title: 'Bring your clients' },
          { id: '3', title: 'Send the first invoice' },
        ]}
      />,
    )
    const list = screen.getByRole('list')
    expect(list.tagName).toBe('OL')
    expect(list).toHaveAttribute('data-variant', 'line')
    expect(within(list).getAllByRole('listitem')[0]).toHaveTextContent(/^1Connect the bank$/)
    expect(container.querySelectorAll('[aria-hidden="true"]')).toHaveLength(3)
    await expectNoAxeViolations(container)
  })
})

describe('quotes', () => {
  it('Quote pull: centred, the figure under the name', async () => {
    const { container } = render(
      <Quote
        variant="pull"
        text="Ten minutes instead of an afternoon."
        name="Mari Tamm"
        role="Finance lead"
        logo={logo}
        figure={{ value: '−80%', label: 'time on invoicing' }}
      />,
    )
    const figure = container.querySelector('[data-slot="quote"]')
    expect(figure).toHaveAttribute('data-variant', 'pull')
    const caption = container.querySelector('figcaption') as HTMLElement
    const number = container.querySelector('[data-slot="quote-figure"]') as HTMLElement
    expect(caption.compareDocumentPosition(number) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(within(caption).getByRole('img', { name: 'Nordhaus' })).toBeInTheDocument()
    await expectNoAxeViolations(container)
  })

  it('Quote logo: in the portrait’s place without a photo, after the name with one', () => {
    const { container, rerender } = render(<Quote text="Words." name="Mari Tamm" logo={logo} />)
    const caption = () => container.querySelector('figcaption') as HTMLElement
    expect(caption().firstElementChild).toHaveAttribute('data-slot', 'quote-logo')
    rerender(
      <Quote
        text="Words."
        name="Mari Tamm"
        photo={{ src: '/m.jpg', width: 80, height: 80, alt: 'Mari Tamm' }}
        logo={logo}
      />,
    )
    expect(caption().firstElementChild).not.toHaveAttribute('data-slot', 'quote-logo')
    expect(caption().lastElementChild?.querySelector('[data-slot="quote-logo"]')).toBeInTheDocument()
  })

  it('QuoteRow: a list of figures with their words, names and a javascript: source dropped', async () => {
    const { container } = render(
      <QuoteRow
        items={[
          {
            id: 'a',
            text: 'Ten minutes.',
            name: 'Mari Tamm',
            role: 'Nordhaus',
            cite: 'https://nordhaus.example/story',
          },
          { id: 'b', text: 'Bills itself.', name: 'Eva Saar', logo, cite: 'javascript:alert(1)' },
        ]}
      />,
    )
    const items = within(screen.getByRole('list')).getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]!.querySelector('figure > figcaption')).toHaveTextContent('Mari TammNordhaus')
    expect(within(items[0]!).getByRole('link', { name: 'Mari Tamm' })).toHaveAttribute(
      'href',
      'https://nordhaus.example/story',
    )
    expect(within(items[1]!).queryByRole('link')).toBeNull()
    expect(container.querySelectorAll('blockquote')[1]).not.toHaveAttribute('cite')
    expect(container.innerHTML).not.toContain('javascript:')
    await expectNoAxeViolations(container)
  })
})
