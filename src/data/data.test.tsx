import { fireEvent, render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useMemo, useState } from 'react'
import type { SortDescriptor } from 'react-aria-components'
import { describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { Avatar, AvatarGroup, initials } from './Avatar.js'
import { Badge } from './Badge.js'
import { Card } from './Card.js'
import { LinkCard } from './LinkCard.js'
import { Cell, Column, Row, Table, TableBody, TableHeader } from './Table.js'

describe('Badge', () => {
  it('shows its words with the tone classes', async () => {
    const { container } = render(
      <Badge tone="success" dot>
        Paid
      </Badge>,
    )
    expect(screen.getByText('Paid').className).toContain('bg-success/12')
    await expectNoAxeViolations(container)
  })
})

describe('Avatar', () => {
  it('makes initials from the first and last word', () => {
    expect(initials('Ada King Lovelace')).toBe('AL')
    expect(initials('cher')).toBe('C')
  })
  it('falls back to initials when the picture fails', async () => {
    const { container } = render(<Avatar name="Ada Lovelace" src="/missing.jpg" />)
    const img = screen.getByRole('img', { name: 'Ada Lovelace' })
    expect(img.tagName).toBe('IMG')
    fireEvent.error(img)
    const fallback = screen.getByRole('img', { name: 'Ada Lovelace' })
    expect(fallback.tagName).toBe('SPAN')
    expect(fallback).toHaveTextContent('AL')
    await expectNoAxeViolations(container)
  })
  it('AvatarGroup counts the rest', () => {
    render(
      <AvatarGroup max={2} label="Team">
        <Avatar name="A B" />
        <Avatar name="C D" />
        <Avatar name="E F" />
      </AvatarGroup>,
    )
    expect(screen.getByRole('group', { name: 'Team' })).toHaveTextContent('+1')
  })
})

describe('Card and LinkCard', () => {
  it('Card is a box as any element', () => {
    const { container } = render(<Card as="article">x</Card>)
    expect(container.querySelector('article[data-slot="card"]')).not.toBeNull()
  })
  it('LinkCard is one link with the card slot', async () => {
    const { container } = render(
      <LinkCard href="/atlas">
        <h3>Atlas</h3>
        <p>Maps for field teams</p>
      </LinkCard>,
    )
    const link = screen.getByRole('link', { name: /Atlas/ })
    expect(link).toHaveAttribute('data-slot', 'card')
    expect(link).toHaveAttribute('href', '/atlas')
    await expectNoAxeViolations(container)
  })
})

const rows = [
  { id: 1, name: 'Atlas', owner: 'Ada', files: 14 },
  { id: 2, name: 'Beacon', owner: 'Grace', files: 3 },
  { id: 3, name: 'Comet', owner: 'Linus', files: 27 },
]

function SortableTable() {
  const [sort, setSort] = useState<SortDescriptor>({ column: 'name', direction: 'ascending' })
  const sorted = useMemo(() => {
    const key = sort.column as keyof (typeof rows)[number]
    const out = [...rows].sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0))
    return sort.direction === 'descending' ? out.reverse() : out
  }, [sort])
  return (
    <Table aria-label="Projects" sortDescriptor={sort} onSortChange={setSort}>
      <TableHeader>
        <Column id="name" isRowHeader allowsSorting>
          Project
        </Column>
        <Column id="owner">Owner</Column>
        <Column id="files" allowsSorting align="end">
          Files
        </Column>
      </TableHeader>
      <TableBody items={sorted}>
        {(r) => (
          <Row id={r.id}>
            <Cell>{r.name}</Cell>
            <Cell>{r.owner}</Cell>
            <Cell align="end">{r.files}</Cell>
          </Row>
        )}
      </TableBody>
    </Table>
  )
}

describe('Table', () => {
  it('is a grid with headers and rows', async () => {
    const { container } = render(<SortableTable />)
    const grid = screen.getByRole('grid', { name: 'Projects' })
    expect(within(grid).getAllByRole('columnheader')).toHaveLength(3)
    expect(within(grid).getAllByRole('row')).toHaveLength(4)
    await expectNoAxeViolations(container)
  })
  it('sorts when a sortable header is pressed', async () => {
    const user = userEvent.setup()
    render(<SortableTable />)
    await user.click(screen.getByRole('columnheader', { name: /Files/ }))
    const firstCells = () => screen.getAllByRole('rowheader').map((c) => c.textContent)
    expect(firstCells()).toEqual(['Beacon', 'Atlas', 'Comet'])
    expect(screen.getByRole('columnheader', { name: /Files/ })).toHaveAttribute('aria-sort', 'ascending')
  })
  it('acts on a row with Enter', async () => {
    const onAction = vi.fn()
    const user = userEvent.setup()
    render(
      <Table aria-label="Files" onRowAction={onAction}>
        <TableHeader>
          <Column isRowHeader>Name</Column>
        </TableHeader>
        <TableBody>
          <Row id="a">
            <Cell>a.txt</Cell>
          </Row>
          <Row id="b">
            <Cell>b.txt</Cell>
          </Row>
        </TableBody>
      </Table>,
    )
    await user.tab()
    await user.keyboard('{ArrowDown}{Enter}')
    expect(onAction).toHaveBeenCalledWith('b')
  })
})

describe('Table density', () => {
  it('marks a compact table and gives its header and cells the shorter rows', () => {
    const { container } = render(
      <Table aria-label="Orders" density="compact">
        <TableHeader>
          <Column isRowHeader>Order</Column>
          <Column align="end">Total</Column>
        </TableHeader>
        <TableBody>
          <Row id="1">
            <Cell>1042</Cell>
            <Cell align="end">€240</Cell>
          </Row>
        </TableBody>
      </Table>,
    )
    expect(container.querySelector('[data-slot="table"]')).toHaveAttribute('data-density', 'compact')
    expect(screen.getAllByRole('columnheader')[0]).toHaveClass('group-data-[density=compact]/table:h-9')
    expect(screen.getByRole('rowheader')).toHaveClass('group-data-[density=compact]/table:py-2')
  })

  it('is comfortable by default', () => {
    const { container } = render(
      <Table aria-label="Orders">
        <TableHeader>
          <Column isRowHeader>Order</Column>
        </TableHeader>
        <TableBody>
          <Row id="1">
            <Cell>1042</Cell>
          </Row>
        </TableBody>
      </Table>,
    )
    expect(container.querySelector('[data-slot="table"]')).toHaveAttribute('data-density', 'comfortable')
  })
})
