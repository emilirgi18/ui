import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, ButtonLink, IconButton } from './Button.js'
import { ButtonRow } from './ButtonRow.js'

const meta = {
  title: 'Foundations/Button',
  component: Button,
  args: { children: 'Save changes', variant: 'primary', size: 'md' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'ghost', 'danger'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof Button>
export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Variants: Story = {
  render: () => (
    <ButtonRow>
      <Button>Start a free trial</Button>
      <Button variant="secondary">Book a demo</Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="danger">Delete project</Button>
    </ButtonRow>
  ),
}

export const Sizes: Story = {
  render: () => (
    <ButtonRow>
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
    </ButtonRow>
  ),
}

export const States: Story = {
  render: () => (
    <ButtonRow>
      <Button isPending>Saving</Button>
      <Button isDisabled>Disabled</Button>
      <Button arrow>See the pricing</Button>
    </ButtonRow>
  ),
}

export const Links: Story = {
  render: () => (
    <ButtonRow>
      <ButtonLink href="#pricing" arrow>
        See the pricing
      </ButtonLink>
      <ButtonLink href="https://react-spectrum.adobe.com/react-aria/" variant="secondary" external>
        Read React Aria's docs
      </ButtonLink>
    </ButtonRow>
  ),
}

const CloseIcon = () => (
  <svg
    viewBox="0 0 20 20"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
  >
    <path d="M5 5l10 10M15 5 5 15" />
  </svg>
)

export const IconButtons: Story = {
  render: () => (
    <ButtonRow>
      <IconButton label="Close">
        <CloseIcon />
      </IconButton>
      <IconButton label="Close" variant="secondary">
        <CloseIcon />
      </IconButton>
      <IconButton label="Close" variant="primary" size="sm">
        <CloseIcon />
      </IconButton>
    </ButtonRow>
  ),
}
