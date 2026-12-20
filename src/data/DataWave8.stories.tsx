import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import type { Key } from 'react-aria-components'
import { FileIcon } from '../lib/icons.js'
import { Avatar } from './Avatar.js'
import { Badge } from './Badge.js'
import { DataTable, type DataTableColumn } from './DataTable.js'
import { ListView, ListViewItem } from './ListView.js'
import { moveTreeItems, reorderItems } from './reorder.js'
import { Tree, TreeItem } from './Tree.js'

const meta = { title: 'Data/ListView, Tree, DataTable', component: ListView } satisfies Meta<typeof ListView>
export default meta
type Story = StoryObj<typeof meta>

const people = [
  { id: 'kadri', name: 'Kadri Lepp', town: 'Tartu', role: 'Owner' },
  { id: 'mart', name: 'Mart Kask', town: 'Pärnu', role: 'Editor' },
  { id: 'liis', name: 'Liis Tamm', town: 'Tallinn', role: 'Editor' },
  { id: 'jaan', name: 'Jaan Saar', town: 'Viljandi', role: 'Viewer' },
]

function Queue() {
  const [items, setItems] = useState([
    { id: 'glaze', name: 'Glaze the cups' },
    { id: 'fire', name: 'Fire the kiln' },
    { id: 'pack', name: 'Pack the Tartu order' },
    { id: 'post', name: 'Post the parcels' },
  ])
  return (
    <ListView
      aria-label="Today’s work"
      items={items}
      onReorder={(event) => setItems((list) => reorderItems(list, event))}
    >
      {(item) => <ListViewItem title={item.name} />}
    </ListView>
  )
}

function Feed() {
  const [count, setCount] = useState(40)
  const [loading, setLoading] = useState(false)
  const items = Array.from({ length: count }, (_, i) => ({
    id: `n${i}`,
    title: `Order ${1000 + i}`,
    town: people[i % 4]?.town,
  }))
  const more = () => {
    setLoading(true)
    setTimeout(() => {
      setCount((c) => c + 40)
      setLoading(false)
    }, 800)
  }
  return (
    <ListView
      aria-label="Orders"
      items={items}
      height={360}
      onLoadMore={count < 200 ? more : undefined}
      isLoadingMore={loading}
    >
      {(item) => <ListViewItem title={item.title} description={item.town} />}
    </ListView>
  )
}

export const ListViews: Story = {
  name: 'ListView',
  args: { children: null },
  render: () => (
    <div className="grid max-w-xl gap-8">
      <ListView aria-label="Team" selectionMode="multiple">
        {people.map((p) => (
          <ListViewItem
            key={p.id}
            id={p.id}
            title={p.name}
            description={p.town}
            start={<Avatar name={p.name} size="sm" decorative />}
            end={<Badge tone={p.role === 'Owner' ? 'action' : 'neutral'}>{p.role}</Badge>}
          />
        ))}
      </ListView>
      <ListView aria-label="Files">
        <ListViewItem
          id="plan"
          title="Floor plan.pdf"
          description="2.4 MB"
          start={<FileIcon className="size-5 text-muted" />}
          href="#plan"
        />
        <ListViewItem
          id="notes"
          title="Kiln notes.txt"
          description="12 kB"
          start={<FileIcon className="size-5 text-muted" />}
          href="#notes"
        />
      </ListView>
      <Queue />
      <Feed />
      <ListView aria-label="Archive" items={[]}>
        {() => <ListViewItem title="" />}
      </ListView>
    </div>
  ),
}

type Folder = { id: string; name: string; children?: Folder[] }
const start: Folder[] = [
  {
    id: 'shop',
    name: 'Shop',
    children: [
      { id: 'cups', name: 'Cups' },
      { id: 'bowls', name: 'Bowls' },
      { id: 'plates', name: 'Plates' },
    ],
  },
  { id: 'studio', name: 'Studio', children: [{ id: 'kiln', name: 'Kiln log' }] },
  { id: 'readme', name: 'Read me' },
]

function Folders() {
  const [tree, setTree] = useState(start)
  const node = (f: Folder) => (
    <TreeItem key={f.id} id={f.id} title={f.name} start={<FileIcon className="size-4" />}>
      {f.children?.map(node)}
    </TreeItem>
  )
  return (
    <Tree
      aria-label="Folders"
      defaultExpandedKeys={['shop', 'studio']}
      allowsDropInto
      onReorder={(event) => setTree((t) => moveTreeItems(t, event))}
    >
      {tree.map(node)}
    </Tree>
  )
}

function Years() {
  const [months, setMonths] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  return (
    <Tree aria-label="Orders by year">
      <TreeItem
        id="2026"
        title="2026"
        description={months.length ? `${months.length} months` : undefined}
        onLoadMore={
          months.length
            ? undefined
            : () => {
                setLoading(true)
                setTimeout(() => {
                  setMonths(['January', 'February', 'March'])
                  setLoading(false)
                }, 900)
              }
        }
        isLoadingMore={loading}
      >
        {months.map((m) => (
          <TreeItem key={m} id={m} title={m} />
        ))}
      </TreeItem>
      <TreeItem id="2025" title="2025">
        <TreeItem id="dec" title="December" />
      </TreeItem>
    </Tree>
  )
}

export const Trees: Story = {
  name: 'Tree',
  args: { children: null },
  render: () => (
    <div className="grid max-w-md gap-8">
      <Folders />
      <Years />
      <Tree aria-label="Pick categories" selectionMode="multiple" defaultExpandedKeys={['tableware']}>
        <TreeItem id="tableware" title="Tableware" description="3 kinds">
          <TreeItem id="cups2" title="Cups" />
          <TreeItem id="bowls2" title="Bowls" />
          <TreeItem id="plates2" title="Plates" />
        </TreeItem>
        <TreeItem id="tools" title="Tools" />
      </Tree>
    </div>
  ),
}

type Order = { id: string; customer: string; town: string; total: number; placed: Date; status: string }
const towns = ['Tartu', 'Pärnu', 'Tallinn', 'Viljandi', 'Narva', 'Rakvere']
const names = ['Kadri Lepp', 'Mart Kask', 'Liis Tamm', 'Jaan Saar', 'Eva Mets', 'Toomas Põld', 'Anu Kivi']
const makeOrders = (n: number, from = 0): Order[] =>
  Array.from({ length: n }, (_, k) => {
    const i = k + from
    return {
      id: `o${1000 + i}`,
      customer: names[i % names.length] as string,
      town: towns[(i * 5) % towns.length] as string,
      total: Math.round(((i * 37) % 400) + 9.5),
      placed: new Date(Date.UTC(2026, (i * 3) % 12, 1 + ((i * 7) % 27))),
      status: ['Paid', 'Packed', 'Sent'][i % 3] as string,
    }
  })
const money = new Intl.NumberFormat('en', { style: 'currency', currency: 'EUR' })
const day = new Intl.DateTimeFormat('en', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})
const orderColumns: DataTableColumn<Order>[] = [
  { id: 'id', label: 'Order', sortable: true, width: 110 },
  { id: 'customer', label: 'Customer', sortable: true, isRowHeader: true },
  { id: 'town', label: 'Town', sortable: true },
  {
    id: 'placed',
    label: 'Placed',
    sortable: true,
    render: (o) => day.format(o.placed),
    filterValue: (o) => day.format(o.placed),
  },
  {
    id: 'status',
    label: 'Status',
    render: (o) => <Badge tone={o.status === 'Sent' ? 'success' : 'neutral'}>{o.status}</Badge>,
  },
  { id: 'total', label: 'Total', sortable: true, align: 'end', render: (o) => money.format(o.total) },
]

function Orders() {
  const [selected, setSelected] = useState<Set<Key>>(new Set())
  return (
    <div className="grid gap-2">
      <DataTable
        aria-label="Orders"
        columns={orderColumns}
        rows={makeOrders(24)}
        searchable
        selectionMode="multiple"
        onSelectionChange={setSelected}
        defaultSort={{ column: 'placed', direction: 'descending' }}
      />
      <p className="text-small text-muted">{selected.size} selected</p>
    </div>
  )
}

function LongOrders() {
  const [rows, setRows] = useState(() => makeOrders(200))
  const [loading, setLoading] = useState(false)
  return (
    <DataTable
      aria-label="All orders"
      columns={orderColumns}
      rows={rows}
      total={1000}
      height={480}
      density="compact"
      resizableColumns
      onLoadMore={
        rows.length < 1000
          ? () => {
              setLoading(true)
              setTimeout(() => {
                setRows((r) => [...r, ...makeOrders(200, r.length)])
                setLoading(false)
              }, 700)
            }
          : undefined
      }
      isLoadingMore={loading}
    />
  )
}

function Lineup() {
  const [rows, setRows] = useState(() => makeOrders(5))
  return (
    <DataTable
      aria-label="Packing order"
      columns={orderColumns.slice(0, 3)}
      rows={rows}
      onReorder={(event) => setRows((list) => reorderItems(list, event))}
    />
  )
}

export const DataTables: Story = {
  name: 'DataTable',
  args: { children: null },
  render: () => (
    <div className="grid gap-10">
      <Orders />
      <LongOrders />
      <Lineup />
      <DataTable aria-label="Loading orders" columns={orderColumns} rows={[]} isLoading />
    </div>
  ),
}
