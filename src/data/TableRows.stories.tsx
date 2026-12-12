import type { Meta, StoryObj } from '@storybook/react-vite'
import { useMemo, useState } from 'react'
import type { SortDescriptor } from 'react-aria-components'
import { DescriptionList } from './DescriptionList.js'
import { Cell, Column, Row, RowToggle, Table, TableBody, TableHeader } from './Table.js'
import { TruncatedCell } from './TruncatedCell.js'

const meta = { title: 'Data/Table rows, DescriptionList', component: Table } satisfies Meta<typeof Table>
export default meta
type Story = StoryObj<typeof meta>

const orders = [
  {
    id: 'o-1042',
    number: '1042',
    client: 'Harbour Bakery',
    total: 1280,
    note: 'Deliver to the side door before 7 am. The loading bay is closed on Mondays, so use the lane behind the bakery and ring twice.',
    lines: [
      { item: 'Oak board, large', qty: 4 },
      { item: 'Bread knife', qty: 2 },
    ],
  },
  {
    id: 'o-1043',
    number: '1043',
    client: 'Northlight Studio',
    total: 340,
    note: 'Invoice to the studio.',
    lines: [{ item: 'Planing set', qty: 1 }],
  },
  {
    id: 'o-1044',
    number: '1044',
    client: 'Café Lume',
    total: 760,
    note: 'Gift wrap the two small boards separately, with the cards from the last order. Keep the receipt out of the boxes.',
    lines: [
      { item: 'Oak board, small', qty: 2 },
      { item: 'Board oil', qty: 3 },
    ],
  },
]
const euro = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' })

function Orders() {
  const [sort, setSort] = useState<SortDescriptor>({ column: 'number', direction: 'ascending' })
  const rows = useMemo(
    () =>
      [...orders].sort((a, b) => {
        const k = sort.column as 'number' | 'total'
        const d = a[k] < b[k] ? -1 : a[k] > b[k] ? 1 : 0
        return sort.direction === 'descending' ? -d : d
      }),
    [sort],
  )
  return (
    <Table
      aria-label="Orders"
      sortDescriptor={sort}
      onSortChange={setSort}
      defaultExpandedKeys={['o-1042']}
      className="min-w-[640px]"
    >
      <TableHeader>
        <Column id="number" isRowHeader allowsSorting>
          Order
        </Column>
        <Column id="client">Client</Column>
        <Column id="note">Note</Column>
        <Column id="total" align="end" allowsSorting>
          Total
        </Column>
      </TableHeader>
      <TableBody items={rows}>
        {(o) => (
          <Row
            id={o.id}
            detail={
              <DescriptionList
                className="max-w-lg"
                items={o.lines.map((l) => ({ term: l.item, details: `${l.qty} pieces` }))}
              />
            }
          >
            <Cell>
              <RowToggle />
              {o.number}
            </Cell>
            <Cell>{o.client}</Cell>
            <TruncatedCell className="max-w-64">{o.note}</TruncatedCell>
            <Cell align="end">{euro.format(o.total)}</Cell>
          </Row>
        )}
      </TableBody>
    </Table>
  )
}

export const DetailRows: Story = { name: 'Detail rows and long cells', render: () => <Orders /> }

export const Description: Story = {
  name: 'DescriptionList',
  render: () => (
    <DescriptionList
      className="max-w-2xl"
      items={[
        { term: 'Plan', details: 'Team, billed yearly' },
        { term: 'Seats', details: '12 of 15 used' },
        { term: 'Billing address', details: 'Rua das Flores, Chiado, Lisbon' },
        { term: 'Next invoice', details: '1 March 2027' },
      ]}
    />
  ),
}
