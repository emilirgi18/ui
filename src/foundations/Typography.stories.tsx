import type { Meta, StoryObj } from '@storybook/react-vite'
import { Stack } from './Stack.js'
import { TextLink } from './TextLink.js'
import { Heading, Label, Text } from './Typography.js'

const meta = { title: 'Foundations/Type', component: Heading } satisfies Meta<typeof Heading>
export default meta
type Story = StoryObj<typeof meta>

export const Headings: Story = {
  args: { level: 2, children: '' },
  render: () => (
    <Stack gap={6}>
      <Heading level={1} size="hero">
        Invoices your clients pay on time
      </Heading>
      <Heading level={2}>Every reminder, written for you.</Heading>
      <Heading level={2} quiet="Sent when you say so.">
        Every reminder, written for you.
      </Heading>
      <Heading level={3}>Plans for teams</Heading>
      <Heading level={4}>Card heading</Heading>
    </Stack>
  ),
}

export const RunningText: Story = {
  args: { level: 2, children: '' },
  render: () => (
    <Stack gap={4} className="max-w-2xl">
      <Label>Updated 12 December</Label>
      <Text size="lead">A lead paragraph opens a section and says what it is about in one or two lines.</Text>
      <Text measure>
        Body text is 16px on a 26px line. Links sit inside sentences with a quiet underline,{' '}
        <TextLink href="#">like this one</TextLink>, and draw a full one on hover.
      </Text>
      <Text size="small" tone="muted">
        Small text is for meta only: dates, counts, footnotes.
      </Text>
      <TextLink href="#" arrow>
        See every plan
      </TextLink>
    </Stack>
  ),
}
