import type { Meta, StoryObj } from '@storybook/react-vite'
import { useMemo, useState } from 'react'
import type { Selection, SortDescriptor } from 'react-aria-components'
import { Heading, Text } from '../foundations/Typography.js'
import { Photo } from '../foundations/Photo.js'
import { Avatar, AvatarGroup } from './Avatar.js'
import { Badge } from './Badge.js'
import { Card } from './Card.js'
import { LinkCard } from './LinkCard.js'
import { Cell, Column, Row, Table, TableBody, TableHeader } from './Table.js'

const meta = { title: 'Data/Badge, Avatar, Card, Table', component: Badge } satisfies Meta<typeof Badge>
export default meta
type Story = StoryObj<typeof meta>

const TONES = ['neutral', 'action', 'info', 'success', 'warning', 'danger'] as const

export const Badges: Story = {
  render: () => (
    <div className="grid gap-4">
      {(['soft', 'solid', 'outline'] as const).map((variant) => (
        <div key={variant} className="flex flex-wrap gap-2">
          {TONES.map((tone) => (
            <Badge key={tone} tone={tone} variant={variant} dot={variant === 'soft'}>
              {tone}
            </Badge>
          ))}
        </div>
      ))}
      <div className="flex gap-2">
        <Badge size="sm">3 new</Badge>
        <Badge size="sm" tone="success">
          Paid
        </Badge>
      </div>
    </div>
  ),
}

export const Avatars: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-6">
      <Avatar name="Ada Lovelace" size="sm" />
      <Avatar name="Grace Hopper" />
      <Avatar name="Linus Torvalds" size="lg" />
      <Avatar name="Missing Picture" src="/does-not-exist.jpg" />
      <AvatarGroup max={3} label="Project team">
        <Avatar name="Ada Lovelace" />
        <Avatar name="Grace Hopper" />
        <Avatar name="Alan Turing" />
        <Avatar name="Katherine Johnson" />
        <Avatar name="Edsger Dijkstra" />
      </AvatarGroup>
    </div>
  ),
}

export const Cards: Story = {
  render: () => (
    <div className="grid max-w-4xl gap-6 md:grid-cols-3">
      <Card>
        <Text size="small" tone="muted">
          Revenue this month
        </Text>
        <p className="mt-2 text-h2 tracking-display">€18,240</p>
        <Badge tone="success" size="sm" className="mt-3">
          +12% on November
        </Badge>
      </Card>
      <LinkCard href="#atlas" padding="none" className="overflow-hidden">
        <Photo src="demo/hills.svg" alt="" width={1600} height={900} frameClassName="aspect-video" />
        <div className="p-5">
          <Heading level={3} size="card">
            Atlas
          </Heading>
          <Text size="small" tone="muted" className="mt-1">
            Maps for field teams
          </Text>
        </div>
      </LinkCard>
      <Card as="article" padding="lg">
        <Heading level={3} size="card">
          Team plan
        </Heading>
        <Text tone="muted" className="mt-2">
          Everything in Free, for up to 20 people.
        </Text>
      </Card>
    </div>
  ),
}

const invoices = [
  { id: 'INV-1042', client: 'Northwind', amount: 4200, status: 'Paid' },
  { id: 'INV-1043', client: 'Globex', amount: 1250, status: 'Overdue' },
  { id: 'INV-1044', client: 'Initech', amount: 980, status: 'Draft' },
  { id: 'INV-1045', client: 'Umbrella', amount: 15600, status: 'Paid' },
]
const STATUS_TONE = { Paid: 'success', Overdue: 'danger', Draft: 'neutral' } as const

function InvoicesTable({ density }: { density?: 'comfortable' | 'compact' }) {
  const [sort, setSort] = useState<SortDescriptor>({ column: 'id', direction: 'ascending' })
  const [selected, setSelected] = useState<Selection>(new Set(['INV-1043']))
  const rows = useMemo(() => {
    const key = sort.column as keyof (typeof invoices)[number]
    const out = [...invoices].sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0))
    return sort.direction === 'descending' ? out.reverse() : out
  }, [sort])
  return (
    <Table
      aria-label="Invoices"
      density={density}
      sortDescriptor={sort}
      onSortChange={setSort}
      selectionMode="single"
      selectedKeys={selected}
      onSelectionChange={setSelected}
      frameClassName="max-w-3xl"
    >
      <TableHeader>
        <Column id="id" isRowHeader allowsSorting>
          Invoice
        </Column>
        <Column id="client" allowsSorting>
          Client
        </Column>
        <Column id="status">Status</Column>
        <Column id="amount" allowsSorting align="end">
          Amount
        </Column>
      </TableHeader>
      <TableBody items={rows}>
        {(r) => (
          <Row id={r.id}>
            <Cell>{r.id}</Cell>
            <Cell>{r.client}</Cell>
            <Cell>
              <Badge size="sm" tone={STATUS_TONE[r.status as keyof typeof STATUS_TONE]}>
                {r.status}
              </Badge>
            </Cell>
            <Cell align="end">€{r.amount.toLocaleString('en')}</Cell>
          </Row>
        )}
      </TableBody>
    </Table>
  )
}

export const TableStory: Story = { name: 'Table', render: () => <InvoicesTable /> }

export const TableCompact: Story = {
  name: 'Table, compact',
  render: () => <InvoicesTable density="compact" />,
}
