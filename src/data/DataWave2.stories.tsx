import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Grid, Col } from '../foundations/Grid.js'
import { Stat } from './Stat.js'
import { Cell, Column, Row, Table, TableBody, TableFooter, TableHeader } from './Table.js'
import { Tag, TagGroup } from './TagGroup.js'

const meta = { title: 'Data/Stat, TagGroup, TableFooter', component: Stat } satisfies Meta<typeof Stat>
export default meta
type Story = StoryObj<typeof meta>

export const Stats: Story = {
  name: 'Stat',
  args: { label: '', value: '' },
  render: () => (
    <Grid>
      <Col span={{ base: 12, sm: 6, lg: 3 }}>
        <Stat
          label="Revenue"
          value="€48,210"
          change={{ value: '+12%', direction: 'up', tone: 'good' }}
          period="vs last month"
        />
      </Col>
      <Col span={{ base: 12, sm: 6, lg: 3 }}>
        <Stat
          label="Costs"
          value="€8,420"
          change={{ value: '−6%', direction: 'down', tone: 'good' }}
          period="vs last month"
        />
      </Col>
      <Col span={{ base: 12, sm: 6, lg: 3 }}>
        <Stat
          label="Overdue invoices"
          value="7"
          change={{ value: '+3', direction: 'up', tone: 'bad' }}
          period="since Monday"
        />
      </Col>
      <Col span={{ base: 12, sm: 6, lg: 3 }}>
        <Stat
          label="Customers"
          value="1,204"
          change={{ value: '0%', direction: 'flat' }}
          period="vs last month"
        />
      </Col>
    </Grid>
  ),
}

function Filters() {
  const [tags, setTags] = useState([
    { id: 'paid', name: 'Paid' },
    { id: 'eur', name: 'Currency: EUR' },
    { id: 'q4', name: 'Q4 2026' },
    { id: 'nordhaus', name: 'Client: Nordhaus' },
  ])
  return (
    <TagGroup
      label="Filters"
      items={tags}
      onRemove={(keys) => setTags((all) => all.filter((t) => !keys.has(t.id)))}
      renderEmptyState={() => 'No filters. Every invoice shows.'}
    >
      {(t) => <Tag id={t.id}>{t.name}</Tag>}
    </TagGroup>
  )
}

export const Tags: Story = {
  name: 'TagGroup',
  args: { label: '', value: '' },
  render: () => (
    <div className="grid max-w-xl gap-8">
      <Filters />
      <TagGroup
        label="Status"
        selectionMode="multiple"
        defaultSelectedKeys={['open']}
        description="Pick any number"
      >
        <Tag id="open">Open</Tag>
        <Tag id="overdue">Overdue</Tag>
        <Tag id="paid">Paid</Tag>
        <Tag id="void" isDisabled>
          Void
        </Tag>
      </TagGroup>
    </div>
  ),
}

const invoices = [
  { id: 'inv-1041', client: 'Nordhaus', due: '14 Dec', total: '€1,200.00' },
  { id: 'inv-1042', client: 'Kalda Bakery', due: '19 Dec', total: '€340.50' },
  { id: 'inv-1043', client: 'Saar & Co', due: '2 Jan', total: '€2,860.00' },
]

export const Totals: Story = {
  name: 'TableFooter',
  args: { label: '', value: '' },
  render: () => (
    <Table aria-label="Open invoices" selectionMode="multiple">
      <TableHeader>
        <Column isRowHeader>Invoice</Column>
        <Column>Client</Column>
        <Column>Due</Column>
        <Column align="end">Total</Column>
      </TableHeader>
      <TableBody items={invoices}>
        {(i) => (
          <Row id={i.id}>
            <Cell>{i.id.toUpperCase()}</Cell>
            <Cell>{i.client}</Cell>
            <Cell>{i.due}</Cell>
            <Cell align="end">{i.total}</Cell>
          </Row>
        )}
      </TableBody>
      <TableFooter>
        <Row id="total">
          <Cell>Total</Cell>
          <Cell>3 invoices</Cell>
          <Cell>{''}</Cell>
          <Cell align="end">€4,400.50</Cell>
        </Row>
      </TableFooter>
    </Table>
  ),
}
