import type { Meta, StoryObj } from '@storybook/react-vite'
import { Form } from 'react-aria-components'
import { Button } from '../foundations/Button.js'
import { ButtonRow } from '../foundations/ButtonRow.js'
import { Checkbox, CheckboxGroup } from './Checkbox.js'
import { Radio, RadioGroup } from './Radio.js'
import { Select, SelectItem, SelectSection } from './Select.js'
import { Switch } from './Switch.js'
import { TextArea, TextField } from './TextField.js'

const meta = { title: 'Forms/Inputs', component: TextField } satisfies Meta<typeof TextField>
export default meta
type Story = StoryObj<typeof meta>

export const TextFields: Story = {
  render: () => (
    <div className="grid max-w-md gap-6">
      <TextField label="Full name" placeholder="Ada Lovelace" />
      <TextField label="Email" type="email" description="We only use it to sign you in." isRequired />
      <TextField label="Company" isInvalid errorMessage="Enter your company's name." />
      <TextField label="Workspace URL" defaultValue="acme" isDisabled />
      <TextArea label="Message" placeholder="What do you need help with?" />
    </div>
  ),
}

const countries = [
  { id: 'de', name: 'Germany' },
  { id: 'id', name: 'Indonesia' },
  { id: 'jp', name: 'Japan' },
  { id: 'nl', name: 'Netherlands' },
]

export const Selects: Story = {
  render: () => (
    <div className="grid max-w-md gap-6">
      <Select label="Plan" placeholder="Choose a plan" description="You can change it later.">
        <SelectItem id="free">Free</SelectItem>
        <SelectItem id="team">Team</SelectItem>
        <SelectItem id="business">Business</SelectItem>
      </Select>
      <Select label="Country" items={countries} defaultSelectedKey="id">
        {(c) => <SelectItem id={c.id}>{c.name}</SelectItem>}
      </Select>
      <Select label="Region" isInvalid errorMessage="Choose a region.">
        <SelectSection title="Europe">
          <SelectItem id="fra">Frankfurt</SelectItem>
          <SelectItem id="ams">Amsterdam</SelectItem>
        </SelectSection>
        <SelectSection title="Asia">
          <SelectItem id="sin">Singapore</SelectItem>
          <SelectItem id="tyo">Tokyo</SelectItem>
        </SelectSection>
      </Select>
    </div>
  ),
}

export const SelectOpen: Story = {
  render: () => (
    <div className="h-80 max-w-md">
      <Select label="Plan" defaultOpen defaultSelectedKey="team">
        <SelectItem id="free">Free</SelectItem>
        <SelectItem id="team">Team</SelectItem>
        <SelectItem id="business">Business</SelectItem>
        <SelectItem id="enterprise" isDisabled>
          Enterprise
        </SelectItem>
      </Select>
    </div>
  ),
}

export const Choices: Story = {
  render: () => (
    <div className="grid max-w-md gap-8">
      <CheckboxGroup label="Notify me about" defaultValue={['mentions']} description="Sent to your email.">
        <Checkbox value="comments">Comments</Checkbox>
        <Checkbox value="mentions">Mentions</Checkbox>
        <Checkbox value="releases" isDisabled>
          Releases
        </Checkbox>
      </CheckboxGroup>
      <Checkbox isIndeterminate>Select all</Checkbox>
      <RadioGroup label="Billing" defaultValue="yearly" orientation="horizontal">
        <Radio value="monthly">Monthly</Radio>
        <Radio value="yearly">Yearly</Radio>
      </RadioGroup>
      <div className="grid gap-3">
        <Switch defaultSelected>Email notifications</Switch>
        <Switch>Weekly summary</Switch>
      </div>
    </div>
  ),
}

export const SignUpForm: Story = {
  render: () => (
    <Form className="grid max-w-md gap-6" onSubmit={(e) => e.preventDefault()}>
      <TextField label="Work email" type="email" isRequired errorMessage="Enter your work email." />
      <Select label="Team size" isRequired placeholder="Choose one">
        <SelectItem id="1">Just me</SelectItem>
        <SelectItem id="2-10">2–10</SelectItem>
        <SelectItem id="11+">11 or more</SelectItem>
      </Select>
      <Checkbox isRequired>I agree to the terms</Checkbox>
      <ButtonRow>
        <Button type="submit">Create account</Button>
        <Button variant="ghost">Cancel</Button>
      </ButtonRow>
    </Form>
  ),
}
