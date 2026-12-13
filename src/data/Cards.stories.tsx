import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../foundations/Button.js'
import { Col, Grid } from '../foundations/Grid.js'
import { Text } from '../foundations/Typography.js'
import { Switch } from '../forms/Switch.js'
import { Avatar } from './Avatar.js'
import { Badge } from './Badge.js'
import { Card, CardFooter, CardHeader } from './Card.js'
import { LinkCard } from './LinkCard.js'
import { ListCard } from './ListCard.js'
import { ProfileCard } from './ProfileCard.js'
import { SettingsCard } from './SettingsCard.js'
import { StatCard } from './StatCard.js'
import { TextLink } from '../foundations/TextLink.js'

const meta = { title: 'Data/Cards', component: Card } satisfies Meta<typeof Card>
export default meta
type Story = StoryObj<typeof meta>

const icon = (d: string) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    <path d={d} />
  </svg>
)
const COIN = icon(
  'M10 3v14M6.5 6.5C6.5 5 8 4.5 10 4.5s3.5.8 3.5 2.3-1.6 2-3.5 2.7S6.5 11 6.5 12.8 8 15.5 10 15.5s3.5-.6 3.5-2',
)
const USERS = icon(
  'M7 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-4.5 8c0-2.5 2-4 4.5-4s4.5 1.5 4.5 4M13 3.5a3 3 0 0 1 0 5.5M15 13c1.5.5 2.5 1.8 2.5 4',
)
const BOX = icon('M3 6.5 10 3l7 3.5v7L10 17l-7-3.5v-7Zm0 0L10 10l7-3.5M10 10v7')
const CLOCK = icon('M10 17.5a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15ZM10 6v4l2.5 2')

export const Looks: Story = {
  render: () => (
    <Grid>
      {(['outline', 'filled', 'raised'] as const).map((variant) => (
        <Col key={variant} span={{ base: 12, md: 4 }} className="flex flex-col gap-(--card-gap)">
          <Card variant={variant}>
            <CardHeader
              title={`${variant[0]!.toUpperCase()}${variant.slice(1)}`}
              description="A card with a header and a footer."
            />
            <Text tone="muted">Invoices sent this month and what is still open.</Text>
            <CardFooter>
              <TextLink href="#invoices" arrow>
                See all invoices
              </TextLink>
            </CardFooter>
          </Card>
          <LinkCard href="#card" variant={variant}>
            <span className="flex flex-col gap-1">
              <span className="text-lead font-medium">Linked {variant} card</span>
              <span className="text-small text-muted">The whole card is one link.</span>
            </span>
          </LinkCard>
        </Col>
      ))}
    </Grid>
  ),
}

export const HeaderAndFooter: Story = {
  name: 'Header and footer',
  render: () => (
    <Grid>
      {(['sm', 'md', 'lg'] as const).map((padding) => (
        <Col key={padding} span={{ base: 12, md: 4 }}>
          <Card padding={padding}>
            <CardHeader
              title={`Padding ${padding}`}
              description="The footer's line runs edge to edge."
              action={
                <Button size="sm" variant="secondary">
                  Export
                </Button>
              }
            />
            <Text tone="muted">Twelve invoices, three of them overdue.</Text>
            <CardFooter align="between">
              <Text size="small" tone="muted">
                Updated 5 minutes ago
              </Text>
              <Button size="sm">Send reminders</Button>
            </CardFooter>
          </Card>
        </Col>
      ))}
    </Grid>
  ),
}

export const StatCards: Story = {
  name: 'StatCard',
  render: () => (
    <Grid>
      <Col span={{ base: 12, sm: 6, lg: 3 }}>
        <StatCard
          label="Revenue"
          value="€48,210"
          change={{ value: '+12%', direction: 'up', tone: 'good' }}
          period="vs last month"
          icon={COIN}
          href="#revenue"
          linkLabel="View report"
        />
      </Col>
      <Col span={{ base: 12, sm: 6, lg: 3 }}>
        <StatCard
          variant="filled"
          label="New clients"
          value="18"
          change={{ value: '+4', direction: 'up', tone: 'good' }}
          period="this month"
          icon={USERS}
        />
      </Col>
      <Col span={{ base: 12, sm: 6, lg: 3 }}>
        <StatCard
          variant="raised"
          label="Orders open"
          value="42"
          change={{ value: '−3', direction: 'down', tone: 'neutral' }}
          period="since Monday"
          icon={BOX}
          href="#orders"
          linkLabel="Open orders"
        />
      </Col>
      <Col span={{ base: 12, sm: 6, lg: 3 }}>
        <StatCard
          label="Overdue"
          value="7"
          change={{ value: '+3', direction: 'up', tone: 'bad' }}
          period="since Monday"
          icon={CLOCK}
        />
      </Col>
    </Grid>
  ),
}

const people = [
  { name: 'Dana Reyes', role: 'Designer', meta: ['Tallinn', 'dana@studio.example'] },
  { name: 'Mart Kask', role: 'Engineer', meta: ['Tartu', 'mart@studio.example'] },
  { name: 'Liis Tamm', role: 'Account manager', meta: ['Tallinn', 'liis@studio.example'] },
]

export const Profiles: Story = {
  name: 'ProfileCard',
  render: () => (
    <div className="flex flex-col gap-10">
      <Grid>
        {people.map((p) => (
          <Col key={p.name} span={{ base: 12, sm: 6, lg: 4 }}>
            <ProfileCard
              {...p}
              href="#person"
              actions={
                <>
                  <Button size="sm" variant="secondary">
                    Message
                  </Button>
                  <Button size="sm" variant="ghost">
                    Profile
                  </Button>
                </>
              }
            />
          </Col>
        ))}
      </Grid>
      <div className="flex max-w-3xl flex-col gap-3">
        {people.map((p) => (
          <ProfileCard
            key={p.name}
            {...p}
            layout="row"
            variant="filled"
            padding="sm"
            actions={
              <Button size="sm" variant="secondary">
                Message
              </Button>
            }
          />
        ))}
      </div>
    </div>
  ),
}

export const Settings: Story = {
  name: 'SettingsCard',
  render: () => (
    <div className="flex max-w-3xl flex-col gap-3">
      <SettingsCard
        title="Weekly summary"
        description="An email every Monday with last week's orders and invoices."
        control={<Switch defaultSelected aria-label="Weekly summary" />}
      />
      <SettingsCard
        variant="filled"
        title="Two-step sign-in"
        description="Ask for a code when you sign in on a new device."
        control={<Switch aria-label="Two-step sign-in" />}
      />
      <SettingsCard
        title="Export your data"
        description="A ZIP file with every order, invoice and client, ready in a few minutes."
        control={
          <Button size="sm" variant="secondary">
            Export data
          </Button>
        }
      />
      <SettingsCard
        tone="danger"
        title="Delete the workspace"
        description="Removes every order, invoice and client for good. This can't be undone."
        control={
          <Button size="sm" variant="secondary">
            Delete the workspace
          </Button>
        }
      />
      <SettingsCard
        tone="danger"
        variant="filled"
        title="Leave the team"
        description="You lose access to its orders straight away."
        control={
          <Button size="sm" variant="secondary">
            Leave the team
          </Button>
        }
      />
    </div>
  ),
}

const orders = [
  { id: '1042', title: 'Order 1042', detail: 'Nordhaus · 2 boards', value: '€240', status: 'Paid' },
  { id: '1041', title: 'Order 1041', detail: 'Lumi Café · 6 boards', value: '€615', status: 'Open' },
  { id: '1040', title: 'Order 1040', detail: 'Kask & Co · 1 knife', value: '€85', status: 'Paid' },
]

export const Lists: Story = {
  name: 'ListCard',
  render: () => (
    <Grid>
      <Col span={{ base: 12, lg: 5 }}>
        <ListCard
          title="Recent orders"
          description="The last three this week."
          action={<Button size="sm">New order</Button>}
          items={orders.map((o) => ({
            id: o.id,
            title: o.title,
            detail: o.detail,
            value: o.value,
            leading: <Avatar name={o.detail.split(' ·')[0]!} size="sm" decorative />,
            href: `#order-${o.id}`,
          }))}
          seeAll={{ label: 'See all orders', href: '#orders' }}
        />
      </Col>
      <Col span={{ base: 12, lg: 4 }}>
        <ListCard
          variant="filled"
          title="Open invoices"
          items={orders.map((o) => ({
            id: o.id,
            title: `Invoice ${o.id}`,
            detail: o.detail,
            value: <Badge tone={o.status === 'Paid' ? 'success' : 'warning'}>{o.status}</Badge>,
          }))}
        />
      </Col>
      <Col span={{ base: 12, lg: 3 }}>
        <ListCard variant="raised" title="Reminders" items={[]} empty="No reminders this week" />
      </Col>
    </Grid>
  ),
}
