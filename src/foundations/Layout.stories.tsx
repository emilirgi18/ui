import type { Meta, StoryObj } from '@storybook/react-vite'
import { Col, Grid } from './Grid.js'
import { Wrap } from './Wrap.js'

const meta = {
  title: 'Foundations/Layout',
  component: Grid,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Grid>
export default meta
type Story = StoryObj<typeof meta>

const Cell = ({ children }: { children: string }) => (
  <div className="rounded-control border border-line bg-surface px-3 py-4 text-small text-muted">
    {children}
  </div>
)

export const TwelveColumns: Story = {
  render: () => (
    <Wrap className="py-8">
      <Grid>
        <Col span={{ base: 12, md: 6, lg: 4 }}>
          <Cell>base 12 · md 6 · lg 4</Cell>
        </Col>
        <Col span={{ base: 12, md: 6, lg: 4 }}>
          <Cell>base 12 · md 6 · lg 4</Cell>
        </Col>
        <Col span={{ base: 12, lg: 4 }}>
          <Cell>base 12 · lg 4</Cell>
        </Col>
        <Col span={{ base: 12, lg: 7 }}>
          <Cell>lg 7</Cell>
        </Col>
        <Col span={{ base: 12, lg: 4 }} start={{ lg: 9 }}>
          <Cell>lg 4, starts on 9</Cell>
        </Col>
      </Grid>
    </Wrap>
  ),
}
