import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Breadcrumb, Breadcrumbs } from './Breadcrumbs.js'
import { Pagination } from './Pagination.js'
import { Tab, TabList, TabPanel, Tabs } from './Tabs.js'

const meta = { title: 'Navigation/Tabs, Breadcrumbs, Pagination', component: Tabs } satisfies Meta<
  typeof Tabs
>
export default meta
type Story = StoryObj<typeof meta>

export const TabsStory: Story = {
  name: 'Tabs',
  render: () => (
    <Tabs className="max-w-xl">
      <TabList aria-label="Project">
        <Tab id="overview">Overview</Tab>
        <Tab id="activity">Activity</Tab>
        <Tab id="settings">Settings</Tab>
        <Tab id="billing" isDisabled>
          Billing
        </Tab>
      </TabList>
      <TabPanel id="overview">The project at a glance: owners, status and the last release.</TabPanel>
      <TabPanel id="activity">Every change, newest first.</TabPanel>
      <TabPanel id="settings">Name, visibility and who can edit.</TabPanel>
    </Tabs>
  ),
}

export const TabsPills: Story = {
  name: 'Tabs, pills',
  render: () => (
    <Tabs variant="pills" className="max-w-xl">
      <TabList aria-label="Orders">
        <Tab id="all">All</Tab>
        <Tab id="open">Open</Tab>
        <Tab id="paid">Paid</Tab>
        <Tab id="archived" isDisabled>
          Archived
        </Tab>
      </TabList>
      <TabPanel id="all">Every order, newest first.</TabPanel>
      <TabPanel id="open">Orders waiting for payment.</TabPanel>
      <TabPanel id="paid">Orders paid in full.</TabPanel>
    </Tabs>
  ),
}

export const BreadcrumbsStory: Story = {
  name: 'Breadcrumbs',
  render: () => (
    <Breadcrumbs>
      <Breadcrumb href="#">Home</Breadcrumb>
      <Breadcrumb href="#">Projects</Breadcrumb>
      <Breadcrumb>Atlas</Breadcrumb>
    </Breadcrumbs>
  ),
}

function PaginationDemo() {
  const [page, setPage] = useState(5)
  return <Pagination page={page} totalPages={12} onPageChange={setPage} labels={{ nav: 'Invoices pages' }} />
}

export const PaginationStory: Story = {
  name: 'Pagination',
  render: () => (
    <div className="grid gap-6">
      <PaginationDemo />
      <Pagination
        page={1}
        totalPages={3}
        href={(p) => `#page-${p}`}
        labels={{ nav: 'Search results pages' }}
      />
    </div>
  ),
}
